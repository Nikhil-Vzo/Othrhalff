import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export async function GET(req: NextRequest) {
  try {
    const authorization = req.headers.get('authorization');
    if (!authorization?.startsWith('Bearer ') || !authorization.slice(7).trim()) {
      return NextResponse.json({ success: false, error: 'Sign in required' }, { status: 401 });
    }
    if (!supabaseUrl || !publicKey) {
      return NextResponse.json({ success: false, error: 'Database service unavailable' }, { status: 503 });
    }

    // Use the verified session and the caller's database permissions on every read.
    const supabase = createClient(supabaseUrl, publicKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { headers: { Authorization: authorization }, fetch: (url, init) => fetch(url, { ...init, cache: 'no-store' }) }
    });
    const { data: { user }, error } = await supabase.auth.getUser(authorization.slice(7));
    if (error || !user) return NextResponse.json({ success: false, error: 'Sign in required' }, { status: 401 });
    const userId = user.id;
    const requestedId = new URL(req.url).searchParams.get('userId');
    if (requestedId && requestedId !== userId) {
      return NextResponse.json({ success: false, error: 'Account changed' }, { status: 403 });
    }

    // 1. Fetch matches where user is participant
    const { data: matchRows, error: matchError } = await supabase
      .from('matches')
      .select('id, user_a, user_b, created_at')
      .or(`user_a.eq.${userId},user_b.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (matchError) throw matchError;

    if (!matchRows || matchRows.length === 0) {
      return NextResponse.json({ success: true, matches: [] });
    }

    // 2. Fetch profiles of matched partners
    const partnerIds = Array.from(new Set(matchRows.map(m => m.user_a === userId ? m.user_b : m.user_a)));
    const matchIds = matchRows.map(m => m.id);

    const [people, history] = await Promise.all([
      supabase.from('profiles')
        .select('id, anonymous_id, real_name, avatar, university, branch, year, bio, gender, interests, is_verified, age, dob')
        .in('id', partnerIds),
      supabase.from('messages').select('id, match_id, sender_id, text, created_at, is_read')
        .in('match_id', matchIds).order('created_at', { ascending: false })
    ]);
    if (people.error || history.error) throw people.error || history.error;
    const profilesMap = new Map((people.data || []).map(p => [p.id, p]));
    const messages = history.data;

    // Build latest message and unread count per match
    const lastMsgMap = new Map<string, { text: string; time: number }>();
    const unreadMap = new Map<string, number>();

    (messages || []).forEach(msg => {
      if (!lastMsgMap.has(msg.match_id)) {
        lastMsgMap.set(msg.match_id, {
          text: msg.text || '',
          time: msg.created_at ? new Date(msg.created_at).getTime() : Date.now()
        });
      }
      if (msg.sender_id !== userId && !msg.is_read) {
        unreadMap.set(msg.match_id, (unreadMap.get(msg.match_id) || 0) + 1);
      }
    });

    // 4. Construct ChatPreview response
    const formatted = matchRows.map(m => {
      const partnerId = m.user_a === userId ? m.user_b : m.user_a;
      const p = (profilesMap.get(partnerId) || {}) as any;
      const last = lastMsgMap.get(m.id);

      return {
        id: m.id,
        partner: {
          id: partnerId,
          anonymousId: p.anonymous_id || 'Unknown',
          realName: p.real_name || 'User',
          avatar: p.avatar,
          university: p.university,
          branch: p.branch,
          year: p.year,
          isVerified: !!p.is_verified,
          gender: p.gender || '',
          bio: p.bio || '',
          age: p.age,
          dob: p.dob || '',
          interests: p.interests || [],
          matchPercentage: 0,
          distance: 'Connected'
        },
        lastMessage: last?.text || null,
        lastMessageTime: last?.time || (m.created_at ? new Date(m.created_at).getTime() : null),
        unreadCount: unreadMap.get(m.id) || 0
      };
    });

    formatted.sort((a, b) => (b.lastMessageTime || 0) - (a.lastMessageTime || 0));
    // Deduplicate partners (one conversation preview per partner)
    const uniqueChats: typeof formatted = [];
    const seenPartners = new Set<string>();
    for (const chat of formatted) {
      if (!seenPartners.has(chat.partner.id)) {
        seenPartners.add(chat.partner.id);
        uniqueChats.push(chat);
      }
    }

    return NextResponse.json({ success: true, matches: uniqueChats }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch {
    return NextResponse.json({ success: false, error: 'Could not load conversations' }, { status: 503 });
  }
}
