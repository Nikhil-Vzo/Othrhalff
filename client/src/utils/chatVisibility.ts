// Matches that used to be split retain per-device visibility settings by source chat.
export type MergeInfo = {
  merged_from_id?: string | null;
  merged_message_ids?: string[] | null;
};

export function chatVisibility(id: string, merge: MergeInfo = {}) {
  // IndexedDB can return previously merged messages before the network responds.
  if (!merge.merged_from_id) {
    try {
      const cached = JSON.parse(localStorage.getItem('otherhalf_merge_' + id) || 'null');
      if (typeof cached?.merged_from_id === 'string' && Array.isArray(cached.merged_message_ids)) merge = cached;
    } catch { /* Storage can be unavailable. */ }
  }
  const retired = merge.merged_from_id;
  const moved = new Set(merge.merged_message_ids ?? []);
  const deletedIds = new Set<string>();
  const cleared = (key: string) => {
    try {
      const ids = JSON.parse(localStorage.getItem('deleted_messages_' + key) || '[]');
      if (Array.isArray(ids)) for (const value of ids) deletedIds.add(value);
    } catch { /* A damaged list must not discard the other chat's settings. */ }
    try {
      return Number(localStorage.getItem('cleared_chat_' + key)) || 0;
    } catch { return 0; }
  };
  const currentClear = cleared(id);
  const oldClear = retired ? cleared(retired) : 0;
  return {
    deletedIds,
    visible(messageId: string, timestamp: number) {
      return !deletedIds.has(messageId) && timestamp > (moved.has(messageId) ? oldClear : currentClear);
    }
  };
}
