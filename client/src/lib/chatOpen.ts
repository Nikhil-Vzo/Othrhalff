import type { MatchProfile } from '../types';
import { matchCacheKey } from './matchCache';
import { supabase } from './supabase';
import type { MergeInfo } from '../utils/chatVisibility';

export type ChatMatch = MergeInfo & { id: string; user_a: string; user_b: string };

export function chatCacheKey(userId: string, matchId: string) {
  return `otherhalf_chat_${userId}_${matchId}_cupid`;
}

export function cachedChatPartner(userId: string, matchId: string): MatchProfile | null {
  try {
    const room = JSON.parse(sessionStorage.getItem(chatCacheKey(userId, matchId)) || 'null');
    if (room?.partner?.id) return room.partner;
  } catch { /* Try the inbox cache instead. */ }
  try {
    const list = JSON.parse(localStorage.getItem(matchCacheKey(userId)) || '[]');
    const partner = Array.isArray(list) && list.find(item => item?.id === matchId)?.partner;
    return partner?.id ? partner : null;
  } catch { return null; }
}

// A route can identify a thread, a retired thread or a partner's profile.
// Resolving a link is read-only, including on failed or ambiguous lookups.
export async function resolveChatMatch(id: string, userId: string): Promise<ChatMatch | null> {
  const direct = await supabase.from('matches').select('*').eq('id', id).maybeSingle();
  if (direct.error) throw direct.error;
  let row = direct.data;
  if (!row && process.env.NEXT_PUBLIC_MATCH_ALIASES === 'true') {
    const alias = await supabase.from('matches').select('*').eq('merged_from_id', id).maybeSingle();
    if (alias.error) throw alias.error;
    row = alias.data;
  }
  if (!row && id !== userId) {
    // Historical pairs can have two threads. A direct link always preserves its
    // own history. A profile link consistently opens the latest existing one.
    const pair = await supabase.from('matches').select('*')
      .or(`and(user_a.eq.${id},user_b.eq.${userId}),and(user_a.eq.${userId},user_b.eq.${id})`)
      .order('created_at', { ascending: false }).order('id', { ascending: false })
      .limit(1).maybeSingle();
    if (pair.error) throw pair.error;
    row = pair.data;
    if (row && row.user_a !== id && row.user_b !== id) return null;
  }
  return row && (row.user_a === userId || row.user_b === userId) ? row : null;
}
