"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { usePresence } from '../context/PresenceContext';
import { useNotifications } from '../context/NotificationContext';
import { supabase } from '../lib/supabase';
import type { LocalMatch as ChatPreview } from '../lib/db';
import { useRouter as useNavigate } from 'next/navigation';
import { Search, Ghost, BadgeCheck } from 'lucide-react';
import { getOptimizedUrl, handleImageError } from '../utils/image';
import { LoadingState } from '../components/LoadingState';
import { buildRealtimeIdFilter, chunkIds } from '../utils/realtime';
import { formatMessageSnippet, messagePreviewText } from '../utils/messagePreview';

import { readMatchCache, readStoredMatches, saveMatches } from '../lib/matchCache';

async function readWithin<T>(request: PromiseLike<T>, ms = 6500) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([request, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('Preview request timed out')), ms);
    })]);
  } finally {
    clearTimeout(timer);
  }
}

const MatchSkeleton = () => (
  <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-900/30 border border-gray-800/50 animate-pulse">
    <div className="w-14 h-14 bg-gray-800 rounded-full" />
    <div className="flex-1 space-y-2">
      <div className="h-4 w-32 bg-gray-800 rounded" />
      <div className="h-3 w-48 bg-gray-800/50 rounded" />
    </div>
  </div>
);

interface ChatPreviewItemProps {
  chat: ChatPreview;
  isOnline: boolean;
  onSelect: (chatId: string) => void;
  onIntent: (chatId: string) => void;
}

const ChatPreviewItem = React.memo<ChatPreviewItemProps>(({ chat, isOnline, onSelect, onIntent }) => {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Chat with ${chat.partner.realName || chat.partner.anonymousId}${chat.unreadCount > 0 ? `, ${chat.unreadCount} unread` : ''}`}
      onPointerEnter={() => onIntent(chat.id)}
      onFocus={() => onIntent(chat.id)}
      onClick={() => onSelect(chat.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(chat.id);
        }
      }}
      className="group relative bg-gray-900/30 hover:bg-gray-800/50 border border-gray-800/50 hover:border-gray-700 rounded-2xl p-4 transition-all duration-300 cursor-pointer active:scale-[0.98]">
      <div className="flex items-center gap-4">
        <div className="relative">
          <img src={getOptimizedUrl(chat.partner.avatar, 64)} alt="Avatar" className="w-14 h-14 rounded-full object-cover border-2 border-gray-800 group-hover:border-gray-600 transition-colors" referrerPolicy="no-referrer" onError={handleImageError} />
          {isOnline && <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-black rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-0.5">
            <div className="flex items-center gap-1 min-w-0 pr-2">
              <h3 className="text-base font-bold text-gray-100 truncate group-hover:text-white transition-colors">{chat.partner.realName || chat.partner.anonymousId}</h3>
              {chat.partner.isVerified && (
                <BadgeCheck className="w-4 h-4 flex-shrink-0 drop-shadow-[0_0_4px_rgba(96,165,250,0.8)]" style={{ color: '#60a5fa' }} aria-hidden="true" />
              )}
            </div>
            {chat.lastMessageTime && <span className="text-[10px] text-gray-500 font-mono whitespace-nowrap">{new Date(chat.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
          </div>
          <div className="flex justify-between items-center">
            <p className={`text-sm truncate pr-4 ${chat.unreadCount > 0 ? 'text-white font-semibold' : 'text-gray-500 group-hover:text-gray-400'}`}>{formatMessageSnippet(chat.lastMessage)}</p>
            {chat.unreadCount > 0 && <div className="bg-neon text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg shadow-neon/20 min-w-[20px] text-center">{chat.unreadCount}</div>}
          </div>
        </div>
      </div>
    </div>
  );
});

ChatPreviewItem.displayName = 'ChatPreviewItem';

export const Matches: React.FC = () => {
  const { currentUser } = useAuth();
  // Remount only this list when switching accounts. Old responses and filters
  // then cannot carry over into another student's inbox.
  return currentUser ? <AccountMatches key={currentUser.id} owner={currentUser.id} /> : null;
};

const AccountMatches = ({ owner }: { owner: string }) => {
  const { isUserOnline, subscribeToUsers, unsubscribeFromUser } = usePresence();
  const { setUnreadMessageCount } = useNotifications();
  const navigate = useNavigate();
  const [chats, setChats] = useState(() => readMatchCache(owner));
  const [loading, setLoading] = useState(!chats.length);
  const [failed, setFailed] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'online'>('all');
  const latest = useRef(chats);
  const version = useRef(0);
  const received = useRef(false);
  const refreshTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const publish = useCallback((rows: ChatPreview[]) => {
    received.current = true;
    latest.current = rows;
    setChats(rows);
    saveMatches(owner, rows);
  }, [owner]);

  const prefetchChat = useCallback((id: string) => navigate.prefetch?.(`/chat/${id}`), [navigate]);
  const handleChatSelect = useCallback((chatId: string) => {
    navigate.push(`/chat/${chatId}`);
    if (latest.current.some(chat => chat.id === chatId && chat.unreadCount)) {
      publish(latest.current.map(c => c.id === chatId ? { ...c, unreadCount: 0 } : c));
    }
  }, [navigate, publish]);

  useEffect(() => {
    let mounted = true;
    let lastViewed: string | null = null;
    try {
      lastViewed = sessionStorage.getItem('last_viewed_match_id_' + owner);
      sessionStorage.removeItem('last_viewed_match_id_' + owner);
    } catch { /* Storage disabled */ }
    const restore = (rows: ChatPreview[]) => {
      if (!mounted || received.current || !rows.length) return;
      latest.current = rows.map(c => c.id === lastViewed ? { ...c, unreadCount: 0 } : c);
      setChats(latest.current);
      setLoading(false);
    };
    if (lastViewed) restore(latest.current);
    void readStoredMatches(owner).then(restore);
    return () => { mounted = false; };
  }, [owner]);

  const loadMatches = useCallback(async () => {
    const request = ++version.current;
    if (!latest.current.length) setLoading(true);
    setFailed(false);
    const before = latest.current;
    let mappedChats: ChatPreview[] | null = null;

    // AuthProvider has already resolved the session. Start the one-query
    // preview immediately instead of waiting on another token refresh.
    // Tier 1: Try get_matches_with_preview RPC
    try {
      const { data: rpcData, error: rpcError } = await readWithin(
        supabase.rpc('get_matches_with_preview', { current_user_id: owner })
      );

      if (!rpcError && Array.isArray(rpcData)) {
        mappedChats = rpcData.map((row: any) => {
          const partner = row.partner_profile || {};
          return {
            id: row.match_id,
            partner: {
              id: row.partner_id,
              anonymousId: partner.anonymous_id || 'Unknown',
              realName: partner.real_name || 'User',
              avatar: partner.avatar,
              university: partner.university,
              branch: partner.branch,
              year: partner.year,
              isVerified: partner.is_verified,
              gender: partner.gender || '',
              bio: partner.bio || '',
              age: partner.age,
              dob: partner.dob || '',
              interests: partner.interests || [],
              matchPercentage: 0,
              distance: 'Connected'
            },
            lastMessage: messagePreviewText(row.last_message),
            lastMessageId: row.last_message?.id,
            lastMessageTime: row.last_message_time ? new Date(row.last_message_time).getTime() : null,
            unreadCount: Number(row.unread_count) || 0
          };
        });
      } else if (rpcError) {
        console.warn('[Matches] RPC query error (will try direct table fallback):', rpcError.message || rpcError);
      }
    } catch (rpcErr) {
      console.warn('[Matches] RPC query exception (will try direct table fallback):', rpcErr);
    }

    if (request !== version.current) return;
    // Tier 2: Direct Supabase Table Fallback (bypasses broken or restricted RPCs)
    if (mappedChats === null) {
      try {
        const { data: matchRows, error: matchError } = await readWithin(supabase
          .from('matches')
          .select('id, user_a, user_b, created_at')
          .or(`user_a.eq.${owner},user_b.eq.${owner}`)
          .order('created_at', { ascending: false }));

        if (!matchError && matchRows && matchRows.length > 0) {
          const partnerIds = Array.from(new Set(matchRows.map((m: any) => m.user_a === owner ? m.user_b : m.user_a)));
          const matchIds = matchRows.map((m: any) => m.id);

          const [people, history] = await readWithin(Promise.all([
            supabase.from('profiles')
              .select('id, anonymous_id, real_name, avatar, university, branch, year, bio, gender, interests, is_verified, age, dob')
              .in('id', partnerIds),
            supabase.from('messages').select('id, match_id, sender_id, text, created_at, is_read')
              .in('match_id', matchIds).order('created_at', { ascending: false })
          ]));
          if (people.error || history.error) throw people.error || history.error;
          const profilesMap = new Map((people.data || []).map(p => [p.id, p]));
          const messages = history.data;
          const lastMsgMap = new Map<string, { id: string; text: string; time: number }>();
          const unreadMap = new Map<string, number>();

          (messages || []).forEach((msg: any) => {
            if (!lastMsgMap.has(msg.match_id)) {
              lastMsgMap.set(msg.match_id, {
                id: msg.id, text: messagePreviewText(msg) || '',
                time: msg.created_at ? new Date(msg.created_at).getTime() : Date.now()
              });
            }
            if (msg.sender_id !== owner && !msg.is_read) {
              unreadMap.set(msg.match_id, (unreadMap.get(msg.match_id) || 0) + 1);
            }
          });

          mappedChats = matchRows.map((m: any) => {
            const partnerId = m.user_a === owner ? m.user_b : m.user_a;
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
              lastMessageId: last?.id,
              lastMessageTime: last?.time || (m.created_at ? new Date(m.created_at).getTime() : null),
              unreadCount: unreadMap.get(m.id) || 0
            };
          });
        } else if (!matchError && matchRows && matchRows.length === 0) {
          mappedChats = [];
        }
      } catch (directErr) {
        console.warn('[Matches] Direct query exception (will try API fallback):', directErr);
      }
    }

    if (request !== version.current) return;
    // Tier 3: Dedicated Server API Endpoint Fallback
    if (mappedChats === null) {
      try {
        const { data: { session } } = await readWithin(supabase.auth.getSession(), 3000);
        if (!session?.access_token || session.user.id !== owner) throw new Error('Session changed');
        const res = await readWithin(fetch('/api/matches', {
          headers: { Authorization: 'Bearer ' + session.access_token }, cache: 'no-store'
        }));
        if (res.ok) {
          const apiJson = await readWithin(res.json());
          if (apiJson?.success && Array.isArray(apiJson.matches)) {
            mappedChats = apiJson.matches.map((chat: ChatPreview) => ({
              ...chat, lastMessage: messagePreviewText(chat.lastMessage)
            }));
          }
        }
      } catch (apiErr) {
        console.warn('[Matches] Server API fallback failed:', apiErr);
      }
    }

    if (request !== version.current) return;
    if (mappedChats === null) {
      setFailed(true);
      setLoading(false);
      return;
    }

    // A live message received while the request was pending wins over an
    // older snapshot. Don't carry a removed conversation into a fresh list.
    if (received.current && before !== latest.current) {
      const current = new Map(latest.current.map(c => [c.id, c]));
      mappedChats = mappedChats.map(chat => {
        const newer = current.get(chat.id);
        return newer && (newer.lastMessageTime || 0) > (chat.lastMessageTime || 0) ? newer : chat;
      });
    }
    mappedChats.sort((a, b) => (b.lastMessageTime || 0) - (a.lastMessageTime || 0));
    const seen = new Set<string>();
    publish(mappedChats.filter(chat => {
      if (!chat.partner.id || seen.has(chat.partner.id)) return false;
      seen.add(chat.partner.id);
      return true;
    }));
    setLoading(false);
  }, [owner, publish]);

  const refreshMatches = useCallback(() => {
    if (refreshTimeoutRef.current) clearTimeout(refreshTimeoutRef.current);
    refreshTimeoutRef.current = setTimeout(() => { void loadMatches(); }, 200);
  }, [loadMatches]);

  useEffect(() => {
    void loadMatches();
    const resume = () => { if (document.visibilityState === 'visible') refreshMatches(); };
    window.addEventListener('online', refreshMatches);
    document.addEventListener('visibilitychange', resume);
    return () => {
      version.current++;
      if (refreshTimeoutRef.current) clearTimeout(refreshTimeoutRef.current);
      window.removeEventListener('online', refreshMatches);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [loadMatches, refreshMatches]);

  const matchIdsKey = useMemo(() => chats.map(c => c.id).sort().join(','), [chats]);
  useEffect(() => {
    if (!matchIdsKey) return;
    const channelNonce = Math.random().toString(36).slice(2);
    let active = true;
    const changed = (msg: any, insert: boolean) => {
      if (!active) return;
      const rows = latest.current;
      const index = rows.findIndex(c => c.id === msg.match_id);
      if (index < 0) return;
      const chat = rows[index];
      const incoming = msg.sender_id !== owner;
      const time = msg.created_at ? Date.parse(msg.created_at) : Date.now();
      const updated = rows.slice();
      if (insert) {
        if (msg.id && chat.lastMessageId === msg.id) return;
        if (time < (chat.lastMessageTime || 0)) return;
        updated[index] = {
          ...chat, lastMessage: messagePreviewText(msg), lastMessageTime: time,
          lastMessageId: msg.id, unreadCount: (chat.unreadCount || 0) + Number(incoming && !msg.is_read)
        };
        updated.sort((a, b) => (b.lastMessageTime || 0) - (a.lastMessageTime || 0));
      } else {
        if (!incoming || !msg.is_read || !chat.unreadCount) return;
        // An older read receipt must not clear an unread reply that arrived later.
        if (time < (chat.lastMessageTime || 0)) return;
        updated[index] = { ...chat, unreadCount: 0 };
      }
      publish(updated);
      setUnreadMessageCount(updated.reduce((sum, c) => sum + c.unreadCount, 0));
    };
    const channels = chunkIds(matchIdsKey.split(',')).map((ids, index) => {
      const filter = buildRealtimeIdFilter('match_id', ids);
      return supabase.channel(`matches-page-messages-${owner}-${channelNonce}-${index}`)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter }, payload => changed(payload.new, true))
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages', filter }, payload => changed(payload.new, false))
        .subscribe();
    });
    return () => {
      active = false;
      channels.forEach(channel => supabase.removeChannel(channel));
    };
  }, [matchIdsKey, owner, publish, setUnreadMessageCount]);

  // Subscribe to new match insertions where current user is a participant
  useEffect(() => {
    const channelA = supabase.channel(`matches-insert-a-${owner}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'matches', filter: `user_a=eq.${owner}` }, () => {
        refreshMatches();
      })
      .subscribe();

    const channelB = supabase.channel(`matches-insert-b-${owner}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'matches', filter: `user_b=eq.${owner}` }, () => {
        refreshMatches();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channelA);
      supabase.removeChannel(channelB);
    };
  }, [owner, refreshMatches]);

  const partnerIds = useMemo(() => {
    return Array.from(new Set(chats.map(chat => chat.partner.id))).sort();
  }, [chats]);

  const partnerIdsKey = partnerIds.join(',');

  useEffect(() => {
    if (partnerIds.length === 0) return;
    subscribeToUsers(partnerIds);
    return () => {
      partnerIds.forEach(id => unsubscribeFromUser(id));
    };
  }, [partnerIdsKey, subscribeToUsers, unsubscribeFromUser]);

  const filteredChats = useMemo(() => {
    return chats.filter(chat => {
      const name = (chat.partner.realName || '').toLowerCase();
      const anonId = (chat.partner.anonymousId || '').toLowerCase();
      const term = searchTerm.toLowerCase();
      const matchesSearch = name.includes(term) || anonId.includes(term);

      if (!matchesSearch) return false;

      if (filter === 'unread') {
        return (chat.unreadCount || 0) > 0;
      }
      if (filter === 'online') {
        return isUserOnline(chat.partner.id);
      }
      return true;
    });
  }, [chats, searchTerm, filter, isUserOnline]);

  if (loading) {
    return (
      <div className="h-full w-full bg-transparent p-4 space-y-4 relative">
        <LoadingState />
        <MatchSkeleton /><MatchSkeleton /><MatchSkeleton />
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-transparent text-white flex flex-col font-sans">
      <div className="p-5 border-b border-gray-800/50 bg-black/20 backdrop-blur-md sticky top-0 z-20">
        <h1 className="text-2xl font-black tracking-tight mb-4 flex items-center gap-2">Matches <span className="bg-neon/10 text-neon text-xs px-2 py-1 rounded-full border border-neon/20">{chats.length}</span></h1>
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-neon transition-colors" />
          <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search matches..." aria-label="Search matches" className="w-full bg-gray-900/50 border border-gray-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-gray-200 focus:outline-none focus:border-neon/50 focus:bg-gray-900 transition-all" />
        </div>
      </div>

      <div className="px-5 py-3 flex gap-2 overflow-x-auto no-scrollbar">
        {(['all', 'unread', 'online'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all ${filter === f ? 'bg-white text-black border-white' : 'bg-transparent text-gray-500 border-gray-800 hover:border-gray-600'}`}>{f.charAt(0).toUpperCase() + f.slice(1)}</button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-3 pb-24">
        {failed && (
          <div role="alert" className="py-4 text-center text-sm text-zinc-300">
            {chats.length ? 'Showing saved chats. Couldn’t refresh.' : 'Couldn’t load your chats.'}
            <button className="ml-3 font-semibold text-neon" onClick={() => void loadMatches()}>Retry</button>
          </div>
        )}
        {filteredChats.length === 0 && chats.length > 0 ? (
          <p className="py-16 text-center text-zinc-400">No conversations match this filter.</p>
        ) : filteredChats.length === 0 && !failed ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Ghost className="w-16 h-16 text-gray-700 mb-4" />
            <p className="text-base font-bold text-gray-400 mb-2">No matches yet</p>
            <p className="text-sm text-gray-600 mb-6 text-center max-w-xs">Start swiping to find your OthrHalff — they're waiting for you!</p>
            <button onClick={() => navigate.push('/home')} className="px-6 py-3 bg-neon text-white font-bold text-sm uppercase tracking-wider rounded-full hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,0,127,0.4)]">
              Start Discovering
            </button>
          </div>
        ) : (
          filteredChats.map(chat => (
            <ChatPreviewItem
              key={chat.id}
              chat={chat}
              isOnline={isUserOnline(chat.partner.id)}
              onSelect={handleChatSelect}
              onIntent={prefetchChat}
            />
          ))
        )}
      </div>
    </div>
  );
};
