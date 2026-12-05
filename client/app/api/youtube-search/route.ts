import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '../_lib/rateLimit';

export const dynamic = 'force-dynamic';

// In-memory cache for fast video ID lookups with maximum bounds
const ytCache = new Map<string, { videoId: string; channel?: string; timestamp: number }>();
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_CACHE_ENTRIES = 1000; // Prevent memory exhaustion / DoS

// Priority official music label channels (normalized lowercase)
const PRIORITY_CHANNELS = [
    't-series',
    'tseries',
    'sony music india',
    'sonymusicindiavevo',
    'zee music company',
    'yrf',
    'yash raj films',
    'tips official',
    'saregama music',
    'shemaroo filmi gaane',
    'universal music india',
    'warner music india',
    'vyrloriginals',
    'vyrl originals',
    'desi music factory',
];

function normalizeChannelName(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function isPriorityChannel(channelName: string): boolean {
    if (!channelName) return false;
    const norm = normalizeChannelName(channelName);
    return PRIORITY_CHANNELS.some(
        (target) => norm === target || norm.includes(target)
    );
}

function setSafeCache(key: string, videoId: string, channel?: string) {
    if (ytCache.size >= MAX_CACHE_ENTRIES) {
        // Evict oldest entry (FIFO)
        const oldestKey = ytCache.keys().next().value;
        if (oldestKey) ytCache.delete(oldestKey);
    }
    ytCache.set(key, { videoId, channel, timestamp: Date.now() });
}

function parseDurationToSec(text: string): number {
    if (!text) return 0;
    const parts = text.split(':').map(Number);
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    return 0;
}

interface Candidate {
    videoId: string;
    title: string;
    channel: string;
    isPriority: boolean;
    durSec: number;
    diff: number;
}

function extractCandidatesFromInitialData(html: string, targetDur: number): Candidate[] {
    const candidates: Candidate[] = [];
    const marker = 'var ytInitialData = ';
    const startIdx = html.indexOf(marker);
    if (startIdx === -1) return candidates;

    const jsonStart = startIdx + marker.length;
    const endIdx = html.indexOf(';</script>', jsonStart);
    if (endIdx === -1) return candidates;

    try {
        const data = JSON.parse(html.slice(jsonStart, endIdx));
        const stack: any[] = [data];

        while (stack.length > 0) {
            const node = stack.pop();
            if (!node || typeof node !== 'object') continue;

            if (node.videoRenderer && typeof node.videoRenderer === 'object') {
                const vr = node.videoRenderer;
                const videoId = vr.videoId;
                if (typeof videoId === 'string' && /^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
                    const title =
                        vr.title?.runs?.[0]?.text ||
                        vr.title?.simpleText ||
                        '';
                    const channel =
                        vr.ownerText?.runs?.[0]?.text ||
                        vr.longBylineText?.runs?.[0]?.text ||
                        vr.shortBylineText?.runs?.[0]?.text ||
                        '';
                    const durStr = vr.lengthText?.simpleText || '';
                    const durSec = parseDurationToSec(durStr);

                    // Ignore shorts/teasers under 70s if target audio is longer than 90s
                    if (targetDur > 90 && durSec > 0 && durSec < 70) continue;
                    // Ignore 1+ hour full movie/jukebox uploads if target is under 15 minutes
                    if (targetDur < 900 && durSec > 1800) continue;

                    const diff = targetDur > 0 && durSec > 0 ? Math.abs(durSec - targetDur) : 0;
                    candidates.push({
                        videoId,
                        title,
                        channel,
                        isPriority: isPriorityChannel(channel),
                        durSec,
                        diff,
                    });
                }
                continue;
            }

            if (Array.isArray(node)) {
                for (let i = node.length - 1; i >= 0; i--) {
                    stack.push(node[i]);
                }
            } else {
                for (const key of Object.keys(node)) {
                    stack.push(node[key]);
                }
            }
        }
    } catch {
        // Fall through to regex fallback
    }

    return candidates;
}

async function isVideoEmbeddable(videoId: string): Promise<boolean> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    try {
        const res = await fetch(
            `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`,
            { signal: controller.signal }
        );
        return res.ok;
    } catch {
        // Don't block playback if oEmbed times out
        return true;
    } finally {
        clearTimeout(timer);
    }
}

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const rawQuery = searchParams.get('q');
    const rawDur = parseFloat(searchParams.get('dur') || '0');

    if (!rawQuery || rawQuery.trim().length === 0) {
        return NextResponse.json({ error: 'Missing search query' }, { status: 400 });
    }

    // Input sanitization: remove potential CRLF or injection characters and clamp length
    const cleanQuery = rawQuery.replace(/[^\w\s\-\.,'’]/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
    const targetDur = Math.min(7200, Math.max(0, isNaN(rawDur) ? 0 : rawDur));
    const cacheKey = `v2_${cleanQuery.toLowerCase()}_${targetDur ? Math.round(targetDur) : ''}`;

    // 1. Check in-memory cache
    const cached = ytCache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp < CACHE_TTL_MS)) {
        return NextResponse.json({ videoId: cached.videoId, channel: cached.channel, source: 'cache' });
    }

    // 2. Rate limit (60 searches per minute per IP)
    const rateLimit = checkRateLimit(req, 60, 60, 'yt_search');
    if (!rateLimit.success) {
        return NextResponse.json(
            { error: 'Rate limit exceeded. Please wait a moment.' },
            { status: 429 }
        );
    }

    // 3. Fetch with strict timeout controller (6s) to prevent connection hanging
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    try {
        const searchSuffix = targetDur > 180 ? ' full song video' : ' official music video';
        const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(cleanQuery + searchSuffix)}`;
        const res = await fetch(searchUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
                'Accept-Language': 'en-US,en;q=0.9',
            },
            signal: controller.signal,
            next: { revalidate: 3600 }
        });
        clearTimeout(timeoutId);

        if (!res.ok) {
            return NextResponse.json({ error: 'Failed to search YouTube' }, { status: 502 });
        }

        const html = await res.text();

        // Primary extraction via ytInitialData JSON (captures channel name accurately)
        let candidates = extractCandidatesFromInitialData(html, targetDur);

        // Regex fallback if ytInitialData structure changes
        if (candidates.length === 0) {
            const regex = /"videoRenderer":\{"videoId":"([a-zA-Z0-9_-]{11})".*?"title":\{"runs":\[\{"text":"(.*?)"\}.*?"lengthText":\{.*?"simpleText":"(.*?)"\}/g;
            let match;
            while ((match = regex.exec(html)) !== null) {
                const videoId = match[1];
                const title = match[2] || '';
                const durStr = match[3] || '';
                const durSec = parseDurationToSec(durStr);
                if (targetDur > 90 && durSec > 0 && durSec < 70) continue;
                if (targetDur < 900 && durSec > 1800) continue;
                const diff = targetDur > 0 && durSec > 0 ? Math.abs(durSec - targetDur) : 0;
                candidates.push({ videoId, title, channel: '', isPriority: false, durSec, diff });
            }
        }

        if (candidates.length > 0) {
            // Sort priority official channels first, then by closest duration match
            candidates.sort((a, b) => {
                if (a.isPriority !== b.isPriority) return a.isPriority ? -1 : 1;
                if (targetDur > 0) return a.diff - b.diff;
                return 0;
            });

            // Pick first embeddable candidate (checking top 4 at most so latency stays low)
            let chosen = candidates[0];
            for (const cand of candidates.slice(0, 4)) {
                if (await isVideoEmbeddable(cand.videoId)) {
                    chosen = cand;
                    break;
                }
            }

            setSafeCache(cacheKey, chosen.videoId, chosen.channel);
            return NextResponse.json({
                videoId: chosen.videoId,
                channel: chosen.channel,
                priorityMatch: chosen.isPriority,
                source: 'live',
                diff: chosen.diff,
            });
        }

        // Fallback: first watch?v= match
        const simpleMatch = html.match(/\/watch\?v=([a-zA-Z0-9_-]{11})/);
        if (simpleMatch && simpleMatch[1]) {
            const videoId = simpleMatch[1];
            setSafeCache(cacheKey, videoId);
            return NextResponse.json({ videoId, source: 'fallback_simple' });
        }

        return NextResponse.json({ videoId: null, message: 'No video found' }, { status: 404 });
    } catch (err: any) {
        console.error('YouTube search route error:', err);
        return NextResponse.json({ error: 'Internal error resolving YouTube video' }, { status: 500 });
    }
}
