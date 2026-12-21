import React, { createContext, useContext, useEffect, useState, useCallback, useRef, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import { getCachedProfilesBulk } from '../services/profileCache';
import { buildRealtimeIdFilter, chunkIds, uniqueValidUuids } from '../utils/realtime';

export interface NotificationItem {
    id: string;
    title: string;
    message: string;
    timestamp: number;
    read: boolean;
    type: 'match' | 'message' | 'system' | 'like';
    fromUserId?: string;
    legacySender?: boolean;
    actionUrl?: string;
    fromUser?: {
        id: string;
        anonymousId: string;
        avatar: string;
        university: string;
    };
}

interface NotificationContextType {
    notifications: NotificationItem[];
    unreadCount: number;
    loading: boolean;
    loadFailed: boolean;
    fetchNotifications: (bg?: boolean) => Promise<void>;
    markAsRead: (id: string) => Promise<void>;
    markAllAsRead: () => Promise<void>;
    deleteNotification: (id: string) => Promise<void>;
    unreadMessageCount: number;
    setUnreadMessageCount: React.Dispatch<React.SetStateAction<number>>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { currentUser } = useAuth();
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const unreadCount = notifications.filter(n => !n.read).length;
    const requestVersion = useRef(0);
    const [unreadMessageCount, setUnreadMessageCountState] = useState(0);

    const setUnreadMessageCount = useCallback((value: React.SetStateAction<number>) => {
        setUnreadMessageCountState(prev => {
            const nextValue = typeof value === 'function' ? (value as Function)(prev) : value;
            return Math.max(0, nextValue);
        });
    }, []);

    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);

    // Debounce Ref to prevent "Thundering Herd" of fetches
    const fetchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const fetchNotifications = useCallback(async (isBackground = false) => {
        if (!currentUser || !supabase) return;
        const version = ++requestVersion.current;
        if (!isBackground) setLoading(true);

        try {
            // Fetch notifications without foreign key join to avoid 500 errors if FK is missing
            const { data, error } = await supabase
                .from('notifications')
                .select('*')
                .eq('user_id', currentUser.id)
                .order('created_at', { ascending: false })
                .limit(50);

            if (error) throw error;

            if (version !== requestVersion.current) return;
            const mapped: NotificationItem[] = (data || []).map((n: any) => ({
                id: n.id,
                title: n.title,
                message: n.message,
                timestamp: new Date(n.created_at).getTime(),
                read: n.is_read || n.read,
                type: n.type,
                fromUserId: n.from_user_id || n.data?.from_user_id,
                legacySender: !n.from_user_id,
                actionUrl: n.action_url || n.data?.action_url || undefined
            }));

            setLoadFailed(false);
            // Ordered newest first. Simultaneous matches with different people are distinct.
            const seen = new Set<string>();
            const visible = mapped.filter(n => {
                if (!n.fromUserId || (n.type !== 'like' && n.type !== 'match')) return true;
                const key = n.type + ':' + n.fromUserId;
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });

            // Show actionable rows immediately. Only visible likes use a profile.
            setNotifications(previous => {
                const photos = new Map(previous.map(n => [n.fromUserId, n.fromUser]));
                return visible.map(n => n.type === 'like' && n.fromUserId
                    ? { ...n, fromUser: photos.get(n.fromUserId) }
                    : n);
            });
            const ids = visible.flatMap(n => n.type === 'like' && n.fromUserId ? [n.fromUserId] : []);
            if (ids.length) {
                void getCachedProfilesBulk(ids).then(profiles => {
                    if (version !== requestVersion.current || !profiles.size) return;
                    // Preserve reads and dismissals made while the photos loaded.
                    setNotifications(current => current.map(n => {
                        const p = n.type === 'like' && n.fromUserId ? profiles.get(n.fromUserId) : null;
                        if (!p) return n;
                        return { ...n, fromUser: {
                            id: p.id, anonymousId: p.anonymous_id,
                            avatar: p.avatar || '', university: p.university || ''
                        } };
                    }));
                }).catch(() => { /* The inbox works without profile photos. */ });
            }
        } catch (err) {
            if (version === requestVersion.current) setLoadFailed(true);
            console.error('Error fetching notifications:', err);
        } finally {
            if (version === requestVersion.current) setLoading(false);
        }
    }, [currentUser?.id]);

    // Debounced Fetcher for Realtime
    const debouncedFetch = useCallback(() => {
        if (fetchTimeoutRef.current) clearTimeout(fetchTimeoutRef.current);
        fetchTimeoutRef.current = setTimeout(() => {
            fetchNotifications(true);
        }, 200);
    }, [fetchNotifications]);

    // Realtime Subscription & Mobile App Wakeup
    useEffect(() => {
        setNotifications([]);
        if (!currentUser?.id) return;

        fetchNotifications();

        const channel = supabase.channel('public:notifications')
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${currentUser.id}` },
                (payload) => {
                    // Trigger mobile/browser notification if app is in background or received new item
                    if (payload.eventType === 'INSERT' && payload.new) {
                        const newNotif = payload.new as any;
                        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
                            if ('serviceWorker' in navigator) {
                                navigator.serviceWorker.ready.then(reg => {
                                    reg.showNotification(newNotif.title || '🎵 New Song Request!', {
                                        body: newNotif.message || 'New request on Sparx FM',
                                        icon: newNotif.data?.track_image || '/favicon.png',
                                        badge: '/favicon.png',
                                        tag: `notif-${newNotif.id || Date.now()}`,
                                        data: { url: newNotif.action_url || '/sparx/music?room=Campus_PCO_247' }
                                    });
                                }).catch(() => {});
                            } else {
                                try {
                                    new Notification(newNotif.title || '🎵 New Song Request!', {
                                        body: newNotif.message,
                                        icon: '/favicon.png'
                                    });
                                } catch (_) {}
                            }
                        }
                    }

                    // When DB changes, wait a moment then fetch
                    debouncedFetch();
                }
            )
            .subscribe();

        // Refresh when app wakes from background / tab focus
        const handleWakeup = () => {
            if (document.visibilityState === 'visible') {
                debouncedFetch();
            }
        };

        document.addEventListener('visibilitychange', handleWakeup);
        window.addEventListener('focus', handleWakeup);

        return () => {
            requestVersion.current++;
            supabase.removeChannel(channel);
            if (fetchTimeoutRef.current) clearTimeout(fetchTimeoutRef.current);
            document.removeEventListener('visibilitychange', handleWakeup);
            window.removeEventListener('focus', handleWakeup);
        };
    }, [currentUser?.id, debouncedFetch, fetchNotifications]);

    // Fetch real-time unread messages count for the chat badge without subscribing to the global messages table.
    useEffect(() => {
        if (!currentUser || !supabase) {
            setUnreadMessageCount(0);
            return;
        }

        let debounceTimeout: NodeJS.Timeout | null = null;
        let isActive = true;
        let messageChannels: ReturnType<typeof supabase.channel>[] = [];
        let matchChannels: ReturnType<typeof supabase.channel>[] = [];
        const channelNonce = Math.random().toString(36).slice(2);
        const matchIdsRef = { current: [] as string[] };

        const removeMessageChannels = () => {
            messageChannels.forEach(channel => supabase.removeChannel(channel));
            messageChannels = [];
        };

        const fetchMatchIds = async () => {
            const { data, error } = await supabase
                .from('matches')
                .select('id')
                .or(`user_a.eq.${currentUser.id},user_b.eq.${currentUser.id}`);

            if (error) {
                console.error('Error fetching match ids for unread count:', error);
                return matchIdsRef.current;
            }

            return uniqueValidUuids((data || []).map(match => match.id));
        };

        const fetchUnreadCount = async (matchIds = matchIdsRef.current) => {
            try {
                if (matchIds.length === 0) {
                    if (isActive) setUnreadMessageCount(0);
                    return;
                }

                const countResults = await Promise.all(
                    chunkIds(matchIds).map(ids =>
                        supabase
                            .from('messages')
                            .select('id', { count: 'exact', head: true })
                            .in('match_id', ids)
                            .neq('sender_id', currentUser.id)
                            .eq('is_read', false)
                    )
                );

                const firstError = countResults.find(result => result.error)?.error;
                if (firstError) {
                    console.error('Error fetching unread messages count:', firstError);
                    return;
                }

                const count = countResults.reduce((total, result) => total + (result.count || 0), 0);

                if (isActive) {
                    setUnreadMessageCount(count);
                }
            } catch (err) {
                console.error('Error fetching unread messages count:', err);
            }
        };

        const debouncedFetch = () => {
            if (debounceTimeout) clearTimeout(debounceTimeout);
            debounceTimeout = setTimeout(() => {
                fetchUnreadCount();
            }, 300);
        };

        const refreshMessageSubscriptions = async () => {
            const matchIds = await fetchMatchIds();
            if (!isActive) return;

            matchIdsRef.current = matchIds;
            await fetchUnreadCount(matchIds);
            removeMessageChannels();

            messageChannels = chunkIds(matchIds).map((ids, index) =>
                supabase
                    .channel(`unread-messages-count-context-${currentUser.id}-${channelNonce}-${index}`)
                    .on(
                        'postgres_changes',
                        { event: '*', schema: 'public', table: 'messages', filter: buildRealtimeIdFilter('match_id', ids) },
                        debouncedFetch
                    )
                    .subscribe()
            );
        };

        refreshMessageSubscriptions();

        matchChannels = [
            supabase
                .channel(`context-matches-user-a-${currentUser.id}-${channelNonce}`)
                .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'matches', filter: `user_a=eq.${currentUser.id}` }, refreshMessageSubscriptions)
                .subscribe(),
            supabase
                .channel(`context-matches-user-b-${currentUser.id}-${channelNonce}`)
                .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'matches', filter: `user_b=eq.${currentUser.id}` }, refreshMessageSubscriptions)
                .subscribe()
        ];

        return () => {
            isActive = false;
            if (debounceTimeout) clearTimeout(debounceTimeout);
            removeMessageChannels();
            matchChannels.forEach(channel => supabase.removeChannel(channel));
        };
    }, [currentUser?.id]);

    const markAsRead = async (id: string) => {
        const notif = notifications.find(n => n.id === id);

        // 1. Optimistic Update (mark all in group as read)
        setNotifications(prev => prev.map(n => {
            if (n.id === id) return { ...n, read: true };
            if (notif?.fromUserId && !notif.legacySender && (notif.type === 'like' || notif.type === 'match') && n.fromUserId === notif.fromUserId && n.type === notif.type) {
                return { ...n, read: true };
            }
            return n;
        }));

        if (!currentUser || !supabase) return;

        // 2. Database Update
        let query = supabase.from('notifications').update({ read: true });

        if (notif?.fromUserId && !notif.legacySender && (notif.type === 'like' || notif.type === 'match')) {
            query = query.eq('user_id', currentUser.id).eq('from_user_id', notif.fromUserId).eq('type', notif.type);
        } else {
            query = query.eq('user_id', currentUser.id).eq('id', id);
        }

        const { error } = await query;
        if (error) {
            console.error("Failed to mark read. Check RLS policies!", error);
            // Revert on error
            debouncedFetch();
        }
    };

    const markAllAsRead = async () => {
        if (!currentUser || !supabase) return;

        // 1. Optimistic Update
        const updated = notifications.map(n => ({ ...n, read: true }));
        setNotifications(updated);


        // 2. Database Update
        const { error } = await supabase
            .from('notifications')
            .update({ read: true })
            .eq('user_id', currentUser.id);

        if (error) {
            console.error('Error marking all read:', error);
            debouncedFetch(); // Revert
        }
    };

    const deleteNotification = async (id: string) => {
        if (!currentUser || !supabase) throw new Error('No active session');
        const notif = notifications.find(n => n.id === id);
        let query = supabase.from('notifications').delete().eq('user_id', currentUser.id);
        if (notif?.fromUserId && !notif.legacySender && (notif.type === 'like' || notif.type === 'match')) {
            query = query.eq('from_user_id', notif.fromUserId).eq('type', notif.type);
        } else {
            query = query.eq('id', id);
        }
        const { data, error } = await query.select('id');
        if (error) throw error;
        if (!data?.some(row => row.id === id)) {
            debouncedFetch();
            throw new Error('Dismissal not confirmed');
        }
        // A slower fetch started before the delete must not restore the old card.
        requestVersion.current++;
        setLoading(false);
        const removed = new Set(data.map(row => row.id));
        setNotifications(prev => prev.filter(n => !removed.has(n.id)));
        debouncedFetch();
    };

    const providerValue = React.useMemo(() => ({
        notifications,
        unreadCount,
        loading,
        loadFailed,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        unreadMessageCount,
        setUnreadMessageCount
    }), [
        notifications,
        unreadCount,
        loading,
        loadFailed,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        unreadMessageCount
    ]);

    return (
        <NotificationContext.Provider value={providerValue}>
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (context === undefined) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
};
