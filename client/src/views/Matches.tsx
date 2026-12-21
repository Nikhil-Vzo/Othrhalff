"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { usePresence } from '../context/PresenceContext';
import { useNotifications } from '../context/NotificationContext';
import { supabase } from '../lib/supabase';
import { MatchProfile } from '../types';
import { useRouter as useNavigate } from 'next/navigation';
import { Search, Ghost, Loader2, BadgeCheck } from 'lucide-react';
import { getOptimizedUrl, handleImageError } from '../utils/image';
import { getRandomQuote } from '../data/loadingQuotes';
import { LoadingState } from '../components/LoadingState';
import { buildRealtimeIdFilter, chunkIds } from '../utils/realtime';
import { formatMessageSnippet, messagePreviewText } from '../utils/messagePreview';

import { db } from '../lib/db';

interface ChatPreview {
  id: string;
  partner: MatchProfile;
  lastMessage: string | null;
  lastMessageTime: number | null;
  unreadCount: number;
}

// v6: IndexedDB (Dexie) + localStorage fallback + stale-while-revalidate
const CACHE_KEY = 'otherhalf_matches_cache_v6';
const CACHE_EXPIRY_KEY = 'otherhalf_matches_expiry_v6';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Helper: read cache from Dexie IndexedDB (falling back to localStorage, stale-while-revalidate)
const readCache = (): ChatPreview[] => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return [];
    const parsed = JSON.parse(cached);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((c: any) => ({
        ...c,
        lastMessage: messagePreviewText(c.lastMessage)
      }));
    }
    return [];
  } catch { return []; }
};

// Async helper to populate state from Dexie
const readDexieMatches = async (): Promise<ChatPreview[]> => {
  try {
    const records = await db.matches.toArray();
    if (records && records.length > 0) {
      return records.map(r => ({
        id: r.id,
        partner: r.partner,
        lastMessage: messagePreviewText(r.lastMessage),
        lastMessageTime: r.lastMessageTime,
        unreadCount: r.unreadCount
      }));
    }
  } catch (e) {
    console.warn('[Dexie Matches] Error reading Dexie matches:', e);
  }
  return readCache();
};

const writeCache = (data: ChatPreview[]) => {
  try {
    // 1. Primary: Persist to Dexie IndexedDB
    const dexieRecords = data.map(c => ({
      id: c.id,
      partner: c.partner,
      lastMessage: c.lastMessage,
      lastMessageTime: c.lastMessageTime,
      unreadCount: c.unreadCount,
      updated_at: Date.now()
    }));
    db.matches.bulkPut(dexieRecords).catch(err => {
      console.warn('[Dexie Matches] Failed to write to Dexie DB:', err);
    });

    // 2. Secondary: Sync to localStorage for fallback
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    localStorage.setItem(CACHE_EXPIRY_KEY, String(Date.now() + CACHE_DURATION));
  } catch { /* quota exceeded — ignore */ }
};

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
}

const ChatPreviewItem = React.memo<ChatPreviewItemProps>(({ chat, isOnline, onSelect }) => {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Chat with ${chat.partner.realName || chat.partner.anonymousId}${chat.unreadCount > 0 ? `, ${chat.unreadCount} unread` : ''}`}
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
  const { isUserOnline, subscribeToUsers, unsubscribeFromUser } = usePresence();
  const { setUnreadMessageCount } = useNotifications();
  const navigate = useNavigate();

  // 1. Initialize state variables to null / empty arrays to avoid SSR issues
  const [chats, setChats] = useState<ChatPreview[]>([]);
  const [loading, setLoading] = useState(true);

  const handleChatSelect = useCallback((chatId: string) => {
    setChats(prev => {
      const updated = prev.map(c => c.id === chatId ? { ...c, unreadCount: 0 } : c);
      writeCache(updated);
      return updated;
    });
    navigate.push(`/chat/${chatId}`);
  }, [navigate]);

  // Load cache and session state on mount
  useEffect(() => {
    let isMounted = true;
    (async () => {
      let initialChats = await readDexieMatches();
      if (!isMounted) return;
      try {
        const lastViewedMatchId = sessionStorage.getItem('last_viewed_match_id');
        if (lastViewedMatchId) {
          initialChats = initialChats.map((c: ChatPreview) => {
            if (c.id === lastViewedMatchId) {
              return {
                ...c,
                unreadCount: 0
              };
            }
            return c;
          });
          writeCache(initialChats);
          sessionStorage.removeItem('last_viewed_match_id');
        }
      } catch (e) {
        console.error(e);
      }
      setChats(initialChats);
      setLoading(initialChats.length === 0);
    })();
    return () => { isMounted = false; };
  }, []);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'online'>('all');

  // Ref to debounce refreshes
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 2. The Core Loading Function — resilient multi-tier loading (RPC -> Direct Table Query -> Server API)
  const loadMatches = useCallback(async (isBackground = false) => {
    if (!supabase) return;
    if (!currentUser?.id) {
      setLoading(false);
      return;
    }
    const hasCache = readCache().length > 0;
    if (!isBackground && !hasCache) setLoading(true);

    let mappedChats: ChatPreview[] | null = null;

    // Ensure session is active before querying authenticated endpoints
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session) {
        await supabase.auth.refreshSession().catch(() => {});
      }
    } catch (_) {}

    // Tier 1: Try get_matches_with_preview RPC
    try {
      const { data: rpcData, error: rpcError } = await supabase
        .rpc('get_matches_with_preview', { current_user_id: currentUser.id });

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

    // Tier 2: Direct Supabase Table Fallback (bypasses broken or restricted RPCs)
    if (mappedChats === null) {
      try {
        const { data: matchRows, error: matchError } = await supabase
          .from('matches')
          .select('id, user_a, user_b, created_at')
          .or(`user_a.eq.${currentUser.id},user_b.eq.${currentUser.id}`)
          .order('created_at', { ascending: false });

        if (!matchError && matchRows && matchRows.length > 0) {
          const partnerIds = Array.from(new Set(matchRows.map((m: any) => m.user_a === currentUser.id ? m.user_b : m.user_a)));
          const matchIds = matchRows.map((m: any) => m.id);

          const { data: profiles } = await supabase
            .from('profiles')
            .select('id, anonymous_id, real_name, avatar, university, branch, year, bio, gender, interests, is_verified, is_premium, age, dob')
            .in('id', partnerIds);

          const profilesMap = new Map((profiles || []).map(p => [p.id, p]));

          const { data: messages } = await supabase
            .from('messages')
            .select('id, match_id, sender_id, text, created_at, is_read')
            .in('match_id', matchIds)
            .order('created_at', { ascending: false });

          const lastMsgMap = new Map<string, { text: string; time: number }>();
          const unreadMap = new Map<string, number>();

          (messages || []).forEach((msg: any) => {
            if (!lastMsgMap.has(msg.match_id)) {
              lastMsgMap.set(msg.match_id, {
                text: messagePreviewText(msg) || '',
                time: msg.created_at ? new Date(msg.created_at).getTime() : Date.now()
              });
            }
            if (msg.sender_id !== currentUser.id && !msg.is_read) {
              unreadMap.set(msg.match_id, (unreadMap.get(msg.match_id) || 0) + 1);
            }
          });

          mappedChats = matchRows.map((m: any) => {
            const partnerId = m.user_a === currentUser.id ? m.user_b : m.user_a;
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
        } else if (matchRows && matchRows.length === 0) {
          mappedChats = [];
        }
      } catch (directErr) {
        console.warn('[Matches] Direct query exception (will try API fallback):', directErr);
      }
    }

    // Tier 3: Dedicated Server API Endpoint Fallback
    if (mappedChats === null) {
      try {
        const res = await fetch(`/api/matches?userId=${encodeURIComponent(currentUser.id)}`);
        if (res.ok) {
          const apiJson = await res.json();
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

    // If all networks failed, preserve cache/previous state instead of blanking out
    if (mappedChats === null) {
      setLoading(false);
      return;
    }

    // Ensure client-side consistency sort by last message time
    mappedChats.sort((a, b) => (b.lastMessageTime || 0) - (a.lastMessageTime || 0));

    // Client-side deduplication safeguard: Keep only first match per unique partner
    const uniqueChats: ChatPreview[] = [];
    const seenPartnerIds = new Set<string>();
    for (const chat of mappedChats) {
      if (!seenPartnerIds.has(chat.partner.id)) {
        seenPartnerIds.add(chat.partner.id);
        uniqueChats.push(chat);
      }
    }

    setChats(prev => {
      const isDifferent = JSON.stringify(prev) !== JSON.stringify(uniqueChats);
      if (isDifferent) {
        writeCache(uniqueChats);
        return uniqueChats;
      }
      return prev;
    });

    setLoading(false);
  }, [currentUser?.id]);

  // 3. Debounced Refresh (Prevents flicker/spam)
  const refreshMatches = useCallback(() => {
    if (refreshTimeoutRef.current) clearTimeout(refreshTimeoutRef.current);
    refreshTimeoutRef.current = setTimeout(() => {
      console.log("⚡ Refreshing Matches (Realtime)");
      loadMatches(true);
    }, 1000); // Wait 1s for database to settle
  }, [loadMatches]);

  // 4. Initial Load & Auth State Listener
  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  // Re-trigger load as soon as Supabase session is established or token refreshed
  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        if (session?.user) {
          loadMatches(true);
        }
      }
    });
    return () => {
      subscription.unsubscribe();
    };
  }, [loadMatches]);

  useEffect(() => {
    if (!currentUser || chats.length === 0) return;

    const matchIds = chats.map(c => c.id).sort();
    const matchIdsKey = matchIds.join(',');
    const channelNonce = Math.random().toString(36).slice(2);
    let messageChannels: ReturnType<typeof supabase.channel>[] = [];

    const removeMessageChannels = () => {
      messageChannels.forEach(ch => supabase.removeChannel(ch));
      messageChannels = [];
    };

    messageChannels = chunkIds(matchIds).map((ids, index) =>
      supabase
        .channel(`matches-page-messages-${currentUser.id}-${channelNonce}-${index}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'messages', filter: buildRealtimeIdFilter('match_id', ids) },
          (payload) => {
            const msg = payload.new as any;
            setChats(prev => {
              const matchId = msg.match_id;
              const chatIndex = prev.findIndex(c => c.id === matchId);
              if (chatIndex === -1) {
                // New match we don't have yet — fall back to full refresh
                refreshMatches();
                return prev;
              }

              const updated = [...prev];
              const chat = { ...updated[chatIndex] };
              chat.lastMessage = messagePreviewText(msg);
              chat.lastMessageTime = msg.created_at ? new Date(msg.created_at).getTime() : Date.now();
              if (msg.sender_id !== currentUser?.id) {
                chat.unreadCount = (chat.unreadCount || 0) + 1;
              }
              updated[chatIndex] = chat;

              // Re-sort
              updated.sort((a, b) => (b.lastMessageTime || 0) - (a.lastMessageTime || 0));
              writeCache(updated);

              // Update global count
              const totalUnreads = updated.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
              setUnreadMessageCount(totalUnreads);

              return updated;
            });
          }
        )
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'messages', filter: buildRealtimeIdFilter('match_id', ids) },
          (payload) => {
            const msg = payload.new as any;
            setChats(prev => {
              const matchId = msg.match_id;
              const chatIndex = prev.findIndex(c => c.id === matchId);
              if (chatIndex === -1) return prev;

              // Avoid full reload on read receipt updates; only update locally if sender is partner
              if (msg.sender_id !== currentUser?.id && msg.is_read) {
                const updated = [...prev];
                const chat = { ...updated[chatIndex] };
                chat.unreadCount = 0; // marked read
                updated[chatIndex] = chat;
                writeCache(updated);

                // Update global count
                const totalUnreads = updated.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
                setUnreadMessageCount(totalUnreads);
                return updated;
              }
              return prev;
            });
          }
        )
        .subscribe()
    );

    return () => {
      removeMessageChannels();
    };
  }, [chats.map(c => c.id).sort().join(','), currentUser, refreshMatches, setUnreadMessageCount]);

  // Subscribe to new match insertions where current user is a participant
  useEffect(() => {
    if (!currentUser) return;

    const channelA = supabase.channel(`matches-insert-a-${currentUser.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'matches', filter: `user_a=eq.${currentUser.id}` }, () => {
        refreshMatches();
      })
      .subscribe();

    const channelB = supabase.channel(`matches-insert-b-${currentUser.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'matches', filter: `user_b=eq.${currentUser.id}` }, () => {
        refreshMatches();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channelA);
      supabase.removeChannel(channelB);
    };
  }, [currentUser?.id, refreshMatches]);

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
        {filteredChats.length === 0 ? (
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
            />
          ))
        )}
      </div>
    </div>
  );
};