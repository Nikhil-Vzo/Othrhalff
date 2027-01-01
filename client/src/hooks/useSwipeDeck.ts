import { useCallback, useEffect, useRef, useState } from 'react';
import { isProfileComplete } from '../lib/profileHelper';
import { supabase } from '../lib/supabase';
import type { MatchProfile, UserProfile } from '../types';
import { calculateMatchPercentage } from '../utils/matchingAlgorithm';
import { analytics } from '../utils/analytics';

type Mode = 'campus' | 'global';
type Swipe = { target: string; name: string; action: 'like' | 'pass' };

function mapCandidate(row: Record<string, any>, viewer: UserProfile, distance: string): MatchProfile {
  const candidate: MatchProfile = {
    id: row.id, realName: row.real_name, anonymousId: row.anonymous_id,
    university: row.university, branch: row.branch, year: row.year || '1st Year',
    gender: row.gender || 'Other', age: row.age, dob: row.dob || '',
    avatar: row.avatar || '/auth-mascot.webp', isVerified: !!row.is_verified,
    interests: row.interests || [], bio: row.bio || '', lookingFor: row.looking_for || [],
    distance, matchPercentage: 0
  };
  candidate.matchPercentage = calculateMatchPercentage(viewer, candidate);
  return candidate;
}

// The component owning this hook is keyed by viewer. A late write from a
// previous account can finish without changing the current account's deck.
export function useSwipeDeck(viewer: UserProfile, mode: Mode) {
  const [queue, setQueue] = useState<MatchProfile[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [isRecycleMode, setReview] = useState(false);
  const [feedError, setFeedError] = useState(false);
  const [pending, setPending] = useState(0);
  const [failures, setFailures] = useState<Swipe[]>([]);
  const [showSuccessBurst, setBurst] = useState(false);
  const request = useRef<AbortController | null>(null);
  const activeWrites = useRef(new Set<string>());
  const decisions = useRef(new Map<string, Swipe['action']>());
  const reviewed = useRef(new Set<string>());
  const moreSkipped = useRef(false);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const burstTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cacheKey = 'otherhalf_deck_' + JSON.stringify([viewer.id, viewer.university, viewer.interests, mode]);

  const refresh = useCallback(async (review: boolean, initial = false) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const { signal } = controller;
    const visible = (id: string) => id && id !== viewer.id && (review
      ? !reviewed.current.has(id) && !activeWrites.current.has(id) && decisions.current.get(id) !== 'like'
      : !decisions.current.has(id));

    if (initial) {
      setFeedError(false);
      setReview(review);
      reviewed.current.clear();
      moreSkipped.current = false;
      let cached: MatchProfile[] = [];
      // Skips can turn into matches elsewhere. Always load those from the server.
      if (!review) {
        try {
          const saved = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
          if (saved?.expires > Date.now()) cached = saved.cards.filter((p: MatchProfile) => visible(p.id));
        } catch { /* Optional browser cache. */ }
      }
      setQueue(cached);
      setLoading(!cached.length);
    }

    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      // Liking a skipped student removes that row. Re-read the prefix on
      // refills so a shrinking result set cannot shift a student past us.
      const pageSize = 20;
      const firstLimit = pageSize + reviewed.current.size;
      const read = (offset = 0) => (review
        ? supabase.rpc('get_skipped_profiles', {
            current_user_id: viewer.id, match_mode: mode, user_university: viewer.university,
            limit_count: offset ? pageSize : firstLimit, offset_count: offset
          })
        : supabase.rpc('get_potential_matches', {
            user_id: viewer.id, match_mode: mode, user_university: viewer.university || ''
          })).abortSignal(signal);
      let result = await read();
      if (result.status === 0 && !signal.aborted && navigator.onLine) {
        await new Promise(resolve => setTimeout(resolve, 750));
        if (!signal.aborted) result = await read();
      }
      if (request.current !== controller) return;
      if (signal.aborted || result.error) throw result.error || new Error('Feed timeout');

      const unique = new Map<string, MatchProfile>();
      const distance = review ? 'Recycled' : mode === 'campus' ? 'On Campus' : 'Global';
      let offset = 0;
      const seen = new Set<string>();
      while (true) {
        const rows = result.data || [];
        const before = seen.size;
        for (const row of rows) {
          if (!row || seen.has(row.id)) continue;
          seen.add(row.id);
          if (visible(row.id) && isProfileComplete(row)) {
            unique.set(row.id, mapCandidate(row, viewer, distance));
          }
        }
        moreSkipped.current = review && rows.length === (offset ? pageSize : firstLimit) && seen.size > before;
        if (!moreSkipped.current || unique.size > 4) break;
        // A page of incomplete or already reviewed profiles is not the end.
        offset += rows.length;
        result = await read(offset);
        if (request.current !== controller) return;
        if (signal.aborted || result.error) throw result.error || new Error('Feed timeout');
      }
      const fresh = Array.from(unique.values());
      if (!review && viewer.interests?.length) fresh.sort((a, b) => b.matchPercentage - a.matchPercentage);
      // Preserve order for the visible cards, but drop anyone the server has
      // removed (including swipes, blocks and matches made in another tab).
      setQueue(previous => {
        const present = new Set(previous.map(p => p.id));
        const retained = previous.map(p => unique.get(p.id)).filter((p): p is MatchProfile => !!p);
        return [...retained, ...fresh.filter(p => !present.has(p.id))];
      });
      setFeedError(false);
      if (!review) {
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify({ expires: Date.now() + 300000, cards: fresh }));
        } catch { /* Storage may be full or blocked. */ }
      }
    } catch {
      if (request.current === controller) setFeedError(true);
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) {
        request.current = null;
        setLoading(false);
      }
    }
  }, [cacheKey, mode, viewer]);

  useEffect(() => {
    void refresh(false, true);
    return () => {
      request.current?.abort();
      request.current = null;
      if (exitTimer.current) clearTimeout(exitTimer.current);
      if (burstTimer.current) clearTimeout(burstTimer.current);
      exitTimer.current = null;
      burstTimer.current = null;
      setBurst(false);
    };
  }, [refresh]);

  // Refill once when the student reaches the end of a full page. A short
  // response already holds all available candidates and needs no extra RPC.
  const previousSize = useRef(0);
  useEffect(() => {
    if (!isLoading && queue.length <= 4 && previousSize.current > 4 && !request.current &&
        (!isRecycleMode || moreSkipped.current)) {
      void refresh(isRecycleMode);
    }
    previousSize.current = queue.length;
  }, [isLoading, isRecycleMode, queue.length, refresh]);

  const save = async (swipe: Swipe) => {
    const { target, action } = swipe;
    if (activeWrites.current.has(target)) return;
    activeWrites.current.add(target);
    setPending(activeWrites.current.size);
    setFailures(items => items.filter(item => item !== swipe));
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      // A delayed pass must never reverse a like already accepted in another tab.
      const { error } = await supabase.from('swipes').upsert({
        liker_id: viewer.id, target_id: target, action
      }, { onConflict: 'liker_id,target_id', ignoreDuplicates: action === 'pass' })
        .abortSignal(controller.signal);
      if (error) throw error;
    } catch {
      setFailures(items => [...items, swipe]);
      return;
    } finally {
      clearTimeout(timeout);
      activeWrites.current.delete(target);
      setPending(activeWrites.current.size);
    }
    if (action === 'like') {
      if (burstTimer.current) clearTimeout(burstTimer.current);
      setBurst(true);
      burstTimer.current = setTimeout(() => setBurst(false), 600);
      analytics.swipeRight();
    } else {
      analytics.swipeLeft();
    }
  };

  const beginSwipe = (card: MatchProfile, action: Swipe['action']) => {
    const target = card.id;
    if (exitTimer.current || target === viewer.id || activeWrites.current.has(target) ||
        (isRecycleMode ? reviewed.current.has(target) : decisions.current.has(target))) return false;
    decisions.current.set(target, action);
    if (isRecycleMode) reviewed.current.add(target);
    try { sessionStorage.removeItem(cacheKey); } catch { /* Storage is optional. */ }

    // Start the write now. Leaving the page during the animation must not lose it.
    // In review, a second pass already exists and needs no database write.
    if (!isRecycleMode || action !== 'pass') {
      void save({ target, action, name: card.realName.split(' ')[0] });
    }
    exitTimer.current = setTimeout(() => {
      setQueue(cards => cards.filter(p => p.id !== target));
      exitTimer.current = null;
    }, 180);
    return true;
  };

  return {
    queue, isLoading, isRecycleMode, feedError, refresh, beginSwipe, showSuccessBurst,
    pending, failed: failures[0], retry: save, isFlying: () => exitTimer.current !== null
  };
}
