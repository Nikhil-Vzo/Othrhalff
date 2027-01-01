"use client";

import React, { useEffect, useState, useRef } from 'react';
import { useRouter as useNavigate } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { useNotifications, type NotificationItem } from '../context/NotificationContext';
import { Bell, Heart, MessageCircle, Zap, Check, X, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ProfilePreviewModal, type ProfileData } from '../components/ProfilePreviewModal';
import { formatMessageSnippet } from '../utils/messagePreview';
import { isUuid } from '../utils/realtime';

// Relative time formatter for notifications
function formatNotificationTime(timestamp: number): string {
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

type Action = 'accept' | 'ignore' | 'profile';
type ActionState = { pending?: Action; slow?: boolean; error?: string; chatId?: string };

const actionKey = (notif: NotificationItem) => notif.fromUserId || notif.id;
const apiUrl = (process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_SERVER_URL || 'https://testing-of.onrender.com').trim().replace(/\/+$/, '');

export const Notifications: React.FC = () => {
  const { currentUser } = useAuth();
  // Unmount the previous inbox, including its preview and any in-flight actions.
  return currentUser ? <Inbox key={currentUser.id} userId={currentUser.id} /> : null;
};

const Inbox = ({ userId }: { userId: string }) => {
  const { notifications, loading, loadFailed, fetchNotifications, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
  const navigate = useNavigate();
  const [states, setStates] = useState<Record<string, ActionState>>({});
  const [preview, setPreview] = useState<{ profile: ProfileData; id: string } | null>(null);
  const selected = preview && notifications.find(n => n.id === preview.id && n.fromUserId === preview.profile.id);
  const requests = useRef(new Map<string, AbortController>());
  const intent = useRef(0);
  const warmed = useRef(false);
  const recoveryTimer = useRef<ReturnType<typeof setTimeout>>();
  const [chatLink, setChatLink] = useState<string | null>(null);
  const unread = notifications.filter(n => !n.read).length;

  useEffect(() => {
    // Wake a sleeping API while the student reads the request, without sending credentials.
    if (warmed.current || !notifications.some(n => n.type === 'like' && !n.matchedChatId &&
      isUuid(n.fromUserId) && n.fromUserId !== userId)) return;
    warmed.current = true;
    void fetch(`${apiUrl}/api/health`, { cache: 'no-store' }).catch(() => {});
  }, [notifications, userId]);

  useEffect(() => {
    const active = requests.current;
    return () => {
      intent.current++;
      clearTimeout(recoveryTimer.current);
      active.forEach(request => request.abort());
      active.clear();
    };
  }, []);

  const openChat = (chatId: string) => {
    if (!isUuid(chatId)) return;
    const url = '/chat/' + chatId;
    const navigation = intent.current;
    clearTimeout(recoveryTimer.current);
    setChatLink(null);
    // The like may already be dismissed when a slow route fails to load.
    // Keep a normal link available without repeating the Accept request.
    recoveryTimer.current = setTimeout(() => {
      if (navigation === intent.current) setChatLink(url);
    }, 2500);
    navigate.push(url);
  };

  const findChat = async (sender: string) => {
    if (!isUuid(sender) || sender === userId) return null;
    const { data, error } = await supabase.from('matches').select('id')
      .or(`and(user_a.eq.${sender},user_b.eq.${userId}),and(user_a.eq.${userId},user_b.eq.${sender})`)
      .limit(1);
    if (error) throw error;
    return data?.[0]?.id ?? null;
  };

  const dismissMatchedLike = (id: string) => {
    void deleteNotification(id).catch(() => console.warn('Could not dismiss matched like'));
    setPreview(prev => prev?.id === id ? null : prev);
  };

  const respond = async (notif: NotificationItem, action: Action) => {
    const key = actionKey(notif);
    // A sender can have duplicate rows and two sets of buttons in the preview.
    if (requests.current.has(key)) return;
    const { id, fromUserId: sender } = notif;
    const controller = new AbortController();
    const { signal } = controller;
    requests.current.set(key, controller);
    const navigation = action === 'ignore' ? null : ++intent.current;
    setStates(prev => ({ ...prev, [key]: { pending: action } }));
    const finish = (error?: string, chatId?: string) => {
      if (requests.current.get(key) !== controller) return;
      requests.current.delete(key);
      setStates(prev => ({ ...prev, [key]: { error, chatId } }));
    };
    const slow = action === 'accept' ? setTimeout(() => {
      setStates(prev => ({ ...prev, [key]: { pending: action, slow: true } }));
    }, 3000) : undefined;
    const timer = setTimeout(() => {
      controller.abort();
      finish('This is taking too long. Try again.');
    }, action === 'accept' ? 40000 : 15000);
    const stopTimers = () => { clearTimeout(timer); clearTimeout(slow); };
    signal.addEventListener('abort', stopTimers, { once: true });
    try {
      if (action === 'ignore') {
        await deleteNotification(id, signal);
        if (!signal.aborted) setPreview(prev => prev?.id === id ? null : prev);
        return;
      }
      if (!isUuid(sender) || sender === userId) return finish('This profile is no longer available.');
      if (action === 'profile') {
        const { data, error } = await supabase.from('profiles')
          .select('id, anonymous_id, avatar, university, year, branch, bio, interests, is_verified')
          .eq('id', sender).abortSignal(signal).single();
        if (signal.aborted || navigation !== intent.current) return;
        if (error || data?.id !== sender) throw error || new Error('Missing profile');
        setPreview({ id, profile: {
          id: data.id, anonymousId: data.anonymous_id, avatar: data.avatar,
          university: data.university, year: data.year, branch: data.branch,
          bio: data.bio, interests: data.interests || [], isVerified: data.is_verified
        } });
        if (!notif.read) void markAsRead(id);
        return;
      }

      // The authenticated endpoint checks the incoming like, blocks and existing
      // matches together. A stale notification must never send an outgoing like.
      const { data: { session }, error } = await supabase.auth.getSession();
      if (signal.aborted) return;
      if (error || !session?.access_token || session.user.id !== userId) {
        return finish('Your session changed. Sign in again to accept this like.');
      }
      const response = await fetch(`${apiUrl}/api/accept-match`, {
        method: 'POST', signal,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ myId: userId, targetId: sender })
      });
      if (signal.aborted) return;
      if (response.status === 403) return finish('This like is no longer available. Tap Ignore to dismiss it.');
      if (response.status === 401) return finish('Your session expired. Sign in again to accept this like.');
      if (!response.ok) throw new Error('Match not confirmed');
      const result = await response.json();
      if (signal.aborted) return;
      if (result?.success !== true || !isUuid(result?.matchId)) throw new Error('Missing chat');
      // The chat is confirmed. Dismiss in the background even after navigation.
      finish(undefined, result.matchId);
      dismissMatchedLike(id);
      if (navigation === intent.current) openChat(result.matchId);
    } catch {
      const message = action === 'ignore' ? 'Couldn’t dismiss this like. Try again.'
        : action === 'profile' ? 'Couldn’t load this profile. Try again.'
        : 'Couldn’t confirm the match. Tap Accept to retry.';
      finish(message);
    } finally {
      stopTimers();
      finish();
    }
  };

  const actions = (notif: NotificationItem) => {
    const { pending: active, error, slow, chatId } = states[actionKey(notif)] || {};
    const existing = notif.matchedChatId || chatId;
    if (isUuid(existing)) return (
      <button disabled={!!active} onClick={() => {
        intent.current++;
        dismissMatchedLike(notif.id);
        openChat(existing);
      }} className="w-full flex items-center justify-center gap-2 min-h-11 rounded-xl bg-pink-400 text-black text-sm font-bold hover:bg-pink-300 active:scale-95 transition disabled:opacity-60">
        <MessageCircle className="w-4 h-4" /> Open chat
      </button>
    );
    return (
      <div className="space-y-2">
        <div className="flex gap-2">
          <button onClick={() => respond(notif, 'accept')} disabled={!!active || !isUuid(notif.fromUserId) || notif.fromUserId === userId}
            aria-busy={active === 'accept'}
            className="flex-1 flex items-center justify-center gap-1.5 min-h-11 rounded-xl bg-pink-400 text-black text-sm font-bold hover:bg-pink-300 active:scale-95 transition disabled:opacity-60">
            {active === 'accept' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            Accept
          </button>
          <button onClick={() => respond(notif, 'ignore')} disabled={!!active}
            aria-busy={active === 'ignore'}
            className="flex-1 flex items-center justify-center gap-1.5 min-h-11 rounded-xl border border-white/15 text-gray-200 text-sm font-semibold hover:bg-white/10 active:scale-95 transition disabled:opacity-60">
            {active === 'ignore' ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
            Ignore
          </button>
        </div>
        {slow && <p role="status" className="text-sm text-gray-300">Still confirming your match…</p>}
        {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
      </div>
    );
  };

  const handleSystemClick = (notif: NotificationItem) => {
    intent.current++;
    void markAsRead(notif.id);
    if (notif.actionUrl) {
      navigate.push(notif.actionUrl);
    }
  };

  const handleMessageClick = async (notif: NotificationItem) => {
    const navigation = ++intent.current;
    void markAsRead(notif.id);
    if (isUuid(notif.matchedChatId)) {
      openChat(notif.matchedChatId);
      return;
    }
    if (!notif.fromUserId) {
      navigate.push('/matches');
      return;
    }
    try {
      const chatId = await findChat(notif.fromUserId);
      if (navigation === intent.current) {
        if (isUuid(chatId)) openChat(chatId);
        else navigate.push('/matches');
      }
    } catch {
      if (navigation === intent.current) navigate.push('/matches');
    }
  };

  return (
    <div className="h-full flex flex-col bg-transparent">
      {/* Header */}
      <div className="px-4 py-4 sm:p-6 flex-wrap gap-2 border-b border-gray-900 flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-black flex items-center gap-2 text-white">
          Notifications
          {unread > 0 && (
            <span className="bg-neon text-white text-xs rounded-full px-2 py-0.5 font-mono">
              {unread}
            </span>
          )}
        </h2>
        {unread > 0 && (
          <button
            onClick={() => markAllAsRead()}
            className="text-xs text-neon hover:text-white transition-colors font-bold min-h-11 border border-neon/30 hover:bg-neon hover:border-neon px-3 py-1 rounded-full"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3 pb-24 md:pb-4">
        {chatLink && (
          <div role="status" className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-2 text-sm text-gray-300">
            Chat taking a while?
            <a href={chatLink} className="inline-flex min-h-11 items-center font-bold text-pink-300">Open chat directly</a>
          </div>
        )}
        {loadFailed && !loading && (
          <div role="alert" className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/5 text-sm text-gray-200">
            Couldn’t refresh notifications.
            <button className="min-h-11 px-2 text-pink-300 font-bold" onClick={() => fetchNotifications()}>Retry</button>
          </div>
        )}
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-neon animate-spin" /></div>
        ) : loadFailed && !notifications.length ? null : notifications.length === 0 ? (
          <div className="text-center py-20 text-gray-600">
            <Bell className="w-16 h-16 mx-auto mb-6 opacity-20" />
            <p>All caught up!</p>
          </div>
        ) : (
          notifications.map(notif => {
            const pending = states[actionKey(notif)]?.pending;
            const available = isUuid(notif.fromUserId) && notif.fromUserId !== userId;
            return (
            <div
              key={notif.id}
              onClick={() => {
                if (notif.type === 'message' || notif.type === 'match') handleMessageClick(notif);
                else if (notif.type === 'system') handleSystemClick(notif);
              }}
              role={(notif.type !== 'like') ? 'button' : undefined}
              tabIndex={(notif.type !== 'like') ? 0 : undefined}
              aria-label={
                notif.type === 'message' ? `Open message from ${notif.title}` :
                notif.type !== 'like' ? notif.title :
                undefined
              }
              onKeyDown={(notif.type !== 'like') ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (notif.type === 'message' || notif.type === 'match') handleMessageClick(notif);
                  else if (notif.type === 'system') handleSystemClick(notif);
                }
              } : undefined}
              className={`p-4 rounded-2xl border transition-all ${(notif.type !== 'like') ? 'cursor-pointer hover:scale-[1.01]' : ''} ${notif.read ? 'bg-gray-900/30 border-gray-800/50' : 'bg-gray-900 border-neon/50 shadow-[0_0_15px_rgba(255,0,127,0.05)]'
                }`}
            >
              <div className="flex items-start gap-4">
                {/* Avatar / Icon */}
                {notif.type === 'like' ? (
                  <button disabled={!!pending || !available} onClick={() => respond(notif, 'profile')}
                    aria-label="Preview profile" className="shrink-0 rounded-full border border-pink-400/50 h-12 w-12 overflow-hidden grid place-items-center text-pink-400">
                    {notif.fromUser?.avatar ? <img src={notif.fromUser.avatar} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" /> : <Heart />}
                  </button>
                ) : (
                  <div className={`mt-1 p-3 rounded-xl flex-shrink-0 ${notif.type === 'match' ? 'bg-green-500/10 text-green-400' :
                    notif.type === 'message' ? 'bg-blue-500/10 text-blue-400' :
                      'bg-gray-700/30 text-gray-300'
                    }`}>
                    {notif.type === 'match' ? <Zap className="w-5 h-5" /> :
                      notif.type === 'message' ? <MessageCircle className="w-5 h-5" /> :
                        <Bell className="w-5 h-5" />}
                  </div>
                )}

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0 break-words">
                      <h4 className={`text-base font-bold mb-1 ${notif.read ? 'text-gray-400' : 'text-white'}`}>
                        {notif.title}
                      </h4>
                      {notif.type === 'like' && (
                        <button onClick={() => respond(notif, 'profile')} disabled={!!pending || !available}
                          aria-busy={pending === 'profile'}
                          className="text-left text-sm text-pink-300 hover:underline min-h-11 disabled:opacity-60">
                          {notif.fromUser?.anonymousId && <span className="block text-xs text-gray-400 break-all">{notif.fromUser.anonymousId}</span>}
                          {!available ? 'Profile unavailable' : pending === 'profile' ? 'Loading…' : 'View profile'}
                        </button>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400 uppercase tracking-wide font-mono whitespace-nowrap">
                      {formatNotificationTime(notif.timestamp)}
                    </span>
                  </div>
                  {notif.type !== 'like' && <p className="text-sm text-gray-400 leading-relaxed break-words">{formatMessageSnippet(notif.message)}</p>}
                </div>
              </div>
              {notif.type === 'like' && <div className="mt-3">{actions(notif)}</div>}
            </div>
          )})
        )}
      </div>

      {preview && selected && (
        <ProfilePreviewModal profile={preview.profile} onClose={() => setPreview(null)}>
          {actions(selected)}
        </ProfilePreviewModal>
      )}
    </div>
  );
};
