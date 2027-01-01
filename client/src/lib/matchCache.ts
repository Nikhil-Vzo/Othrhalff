import { db, type LocalMatch } from './db';
import { messagePreviewText } from '../utils/messagePreview';

// Older caches have no owner. They cannot be shown before the network has
// verified which conversations belong to the signed-in account.
export const matchCacheKey = (owner: string) => 'otherhalf_matches_v7_' + owner;

function previews(value: unknown): LocalMatch[] {
  if (!Array.isArray(value)) return [];
  return value.filter(row => row?.id && row.partner?.id).map(row => ({
    ...row, lastMessage: messagePreviewText(row.lastMessage)
  }));
}

export function readMatchCache(owner: string) {
  try {
    return previews(JSON.parse(localStorage.getItem(matchCacheKey(owner)) || '[]'));
  } catch { return []; }
}

export async function readStoredMatches(owner: string) {
  try {
    const snapshot = await db.matches.get(matchCacheKey(owner));
    return previews(snapshot?.chats);
  } catch { return []; }
}

export function saveMatches(owner: string, chats: LocalMatch[]) {
  const key = matchCacheKey(owner);
  try {
    void db.matches.put({ id: key, chats, updated_at: Date.now() }).catch(() => {});
  } catch { /* IndexedDB unavailable */ }
  try {
    // Keep synchronous storage small even when avatars are inline photos.
    const compact = chats.slice(0, 40).map(chat => ({
      ...chat,
      partner: { ...chat.partner, avatar: chat.partner.avatar?.startsWith('data:') ? '' : chat.partner.avatar }
    }));
    localStorage.setItem(key, JSON.stringify(compact));
  } catch {
    try { localStorage.removeItem(key); } catch { /* Storage unavailable */ }
  }
}
