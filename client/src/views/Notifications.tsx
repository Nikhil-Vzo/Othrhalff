"use client";

import React, { useState, useRef } from 'react';
import { useRouter as useNavigate } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { useNotifications, type NotificationItem } from '../context/NotificationContext';
import { Bell, Heart, MessageCircle, Zap, Check, X, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ProfilePreviewModal, type ProfileData } from '../components/ProfilePreviewModal';
import { formatMessageSnippet } from '../utils/messagePreview';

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

export const Notifications: React.FC = () => {
  const { currentUser } = useAuth();
  const { notifications, loading, loadFailed, fetchNotifications, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
  const navigate = useNavigate();
  const [pending, setPending] = useState<{ id: string; action: 'accept' | 'ignore' | 'profile' } | null>(null);
  const [failure, setFailure] = useState<{ id: string; message: string } | null>(null);
  const [preview, setPreview] = useState<{ profile: ProfileData; notification: NotificationItem } | null>(null);
  const busy = useRef(false);
  const unread = notifications.filter(n => !n.read).length;

  const findChat = async (sender: string) => {
    if (!currentUser) return null;
    const { data, error } = await supabase.from('matches').select('id')
      .or(`and(user_a.eq.${sender},user_b.eq.${currentUser.id}),and(user_a.eq.${currentUser.id},user_b.eq.${sender})`)
      .limit(1);
    if (error) throw error;
    return data?.[0]?.id ?? null;
  };

  const respond = async (notif: NotificationItem, action: 'accept' | 'ignore' | 'profile') => {
    if (busy.current || !currentUser) return;
    busy.current = true;
    const { id, fromUserId: sender } = notif;
    setPending({ id, action });
    setFailure(null);
    try {
      if (action === 'ignore') {
        await deleteNotification(id);
        setPreview(null);
        return;
      }
      if (!sender) {
        setFailure({ id, message: 'This profile is no longer available.' });
        return;
      }
      if (action === 'profile') {
        const { data, error } = await supabase.from('profiles')
          .select('id, anonymous_id, avatar, university, year, branch, bio, interests, is_verified')
          .eq('id', sender).single();
        if (error || !data) throw error || new Error('Missing profile');
        setPreview({ notification: notif, profile: {
          id: data.id, anonymousId: data.anonymous_id, avatar: data.avatar,
          university: data.university, year: data.year, branch: data.branch,
          bio: data.bio, interests: data.interests || [], isVerified: data.is_verified
        } });
        if (!notif.read) void markAsRead(id);
        return;
      }

      let chatId = await findChat(sender);
      if (!chatId) {
        // Replaying a like triggers fresh notifications, even on an UPDATE.
        const { data, error } = await supabase.from('swipes').select('action')
          .eq('liker_id', currentUser.id).eq('target_id', sender).maybeSingle();
        if (error) throw error;
        if (data?.action !== 'like') {
          const result = await supabase.from('swipes').upsert({
            liker_id: currentUser.id, target_id: sender, action: 'like'
          }, { onConflict: 'liker_id,target_id' });
          if (result.error) throw result.error;
        }
        // Match creation runs inside the swipe transaction. Confirm before dismissing.
        chatId = await findChat(sender);
      }
      if (!chatId) {
        setFailure({ id, message: 'No match yet. Your like is saved. Tap Accept to check again.' });
        return;
      }
      // A cleanup failure should never block access to a confirmed chat.
      await deleteNotification(id).catch(() => console.warn('Could not dismiss matched like'));
      setPreview(null);
      navigate.push(`/chat/${chatId}`);
    } catch {
      const message = action === 'ignore' ? 'Couldn’t dismiss this like. Try again.'
        : action === 'profile' ? 'Couldn’t load this profile. Try again.'
        : 'Couldn’t confirm the match. Tap Accept to retry.';
      setFailure({ id, message });
    } finally {
      busy.current = false;
      setPending(null);
    }
  };

  const actions = (notif: NotificationItem) => {
    const active = pending?.id === notif.id ? pending.action : null;
    return (
      <div className="space-y-2">
        <div className="flex gap-2">
          <button onClick={() => respond(notif, 'accept')} disabled={!!pending || !notif.fromUserId}
            aria-busy={active === 'accept'}
            className="flex-1 flex items-center justify-center gap-1.5 min-h-11 rounded-xl bg-pink-400 text-black text-sm font-bold hover:bg-pink-300 active:scale-95 transition disabled:opacity-60">
            {active === 'accept' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            Accept
          </button>
          <button onClick={() => respond(notif, 'ignore')} disabled={!!pending}
            aria-busy={active === 'ignore'}
            className="flex-1 flex items-center justify-center gap-1.5 min-h-11 rounded-xl border border-white/15 text-gray-200 text-sm font-semibold hover:bg-white/10 active:scale-95 transition disabled:opacity-60">
            {active === 'ignore' ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
            Ignore
          </button>
        </div>
        {failure?.id === notif.id && <p role="alert" className="text-sm text-rose-300">{failure.message}</p>}
      </div>
    );
  };

  const handleSystemClick = async (notif: NotificationItem) => {
    await markAsRead(notif.id);
    if (notif.actionUrl) {
      navigate.push(notif.actionUrl);
    }
  };

  const handleMessageClick = async (notif: NotificationItem) => {
    if (!notif.fromUserId) {
      navigate.push('/matches');
      return;
    }
    try {
      const chatId = await findChat(notif.fromUserId);
      void markAsRead(notif.id);
      navigate.push(chatId ? `/chat/${chatId}` : '/matches');
    } catch {
      navigate.push('/matches');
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
          notifications.map(notif => (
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
                  <button disabled={!!pending || !notif.fromUserId} onClick={() => respond(notif, 'profile')}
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
                        <button onClick={() => respond(notif, 'profile')} disabled={!!pending || !notif.fromUserId}
                          aria-busy={pending?.id === notif.id && pending.action === 'profile'}
                          className="text-left text-sm text-pink-300 hover:underline min-h-11 disabled:opacity-60">
                          {notif.fromUser?.anonymousId && <span className="block text-xs text-gray-400 break-all">{notif.fromUser.anonymousId}</span>}
                          {!notif.fromUserId ? 'Profile unavailable' : pending?.id === notif.id && pending.action === 'profile' ? 'Loading…' : 'View profile'}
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
          ))
        )}
      </div>

      {preview && (
        <ProfilePreviewModal profile={preview.profile} onClose={() => setPreview(null)}>
          {actions(preview.notification)}
        </ProfilePreviewModal>
      )}
    </div>
  );
};
