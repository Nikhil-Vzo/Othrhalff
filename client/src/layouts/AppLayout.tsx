"use client";

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LoadingState } from '../components/LoadingState';
import { ProfileDot } from '../components/ProfileReminder';
import { profileCompletion } from '../lib/profileCompletion';
import { useAuth } from '../context/AuthContext';
import { useCall } from '../context/CallContext';
import { useNotifications } from '../context/NotificationContext';
import { Ghost, MessageCircle, User, MessageSquarePlus, Sparkles, Zap, Gamepad2, Home, Menu } from 'lucide-react';
import dynamic from 'next/dynamic';
import { StarField } from '../components/StarField';
import { supabase } from '../lib/supabase';
import { AuthPromptModal } from '../components/AuthPromptModal';
import { getOptimizedUrl, handleImageError } from '../utils/image';
import { PLAYGROUND_CONFIG } from '../constants';
import { SearchIcon, BellIcon, LockIcon } from './NavIcons';
import motion from './SidebarMotion.module.css';

const VideoCall = dynamic(() => import('../components/VideoCall').then(mod => mod.VideoCall), {
  ssr: false
});

import { IncomingCallModal } from '../components/IncomingCallModal';
import { OutgoingCallModal } from '../components/OutgoingCallModal';
import { PushNotificationModal } from '../components/PushNotificationModal';
import { FloatingMusicMiniPlayer } from '../components/FloatingMusicMiniPlayer';

const TypingDots = () => (
  <g className={motion.typing} fill="currentColor" stroke="none">
    {[8, 12, 16].map(x => <circle key={x} cx={x} cy="11.5" r="1.15" />)}
  </g>
);

// Touch :active ends on release. Keep the one-shot animation alive through navigation.
function replayNavMotion(event: React.MouseEvent<HTMLElement>) {
  const button = (event.target as Element).closest('button');
  if (!button || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  if (button.classList.contains(motion.tapped)) {
    button.classList.remove(motion.tapped);
    // Flush the previous animation only on repeat taps.
    void button.offsetWidth;
  }
  button.classList.add(motion.tapped);
}

const PUBLIC_ROUTES = ['/', '/login', '/confessions', '/about', '/privacy', '/terms', '/guidelines', '/contact', '/safety', '/maintenance', '/blog', '/vs-omegle', '/careers', '/reddit', '/developers', '/team', '/faq', '/how-verification-works', '/vibe', '/campus', '/tea', '/vs', '/compatibility'];

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { currentUser, needsOnboarding, isLoading, authError, retryAuth, logout } = useAuth();
  const { 
    isCallActive, 
    appId, 
    channelName, 
    token, 
    partnerName, 
    partnerAvatar, 
    callType, 
    callSessionId, 
    endCall,
    incomingCall,
    outgoingCall,
    acceptCall,
    rejectCall,
    cancelOutgoingCall
  } = useCall();
  const { unreadCount, unreadMessageCount } = useNotifications();
  const pathname = usePathname() || '';
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDiscoverMatchmaking, setIsDiscoverMatchmaking] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    const handleDiscoverMatchmaking = (e: any) => {
      setIsDiscoverMatchmaking(!!e.detail?.active);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    window.addEventListener('discover-matchmaking', handleDiscoverMatchmaking);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      window.removeEventListener('discover-matchmaking', handleDiscoverMatchmaking);
    };
  }, []);

  useEffect(() => {
    if (pathname !== '/discover') {
      setIsDiscoverMatchmaking(false);
    }
  }, [pathname]);

  // Warm the bell destination for both the mobile home button and desktop sidebar.
  useEffect(() => {
    if (!currentUser?.id || needsOnboarding || isLoading) return;
    router.prefetch('/notifications');
    router.prefetch('/matches');
  }, [router, currentUser?.id, needsOnboarding, isLoading]);

  // Keep public articles and campus pages accessible while sign-in recovers.
  const isPublicSEOPath = pathname.startsWith('/vibe/') || pathname.startsWith('/vs/') || pathname.startsWith('/campus/') || pathname.startsWith('/tea/') || pathname.startsWith('/blog/') || pathname.startsWith('/compatibility/');
  const protectedRoute = !PUBLIC_ROUTES.includes(pathname) && !isPublicSEOPath && pathname !== '/auth/callback';

  useEffect(() => {
    // The login and callback pages handle their own redirects and error messages.
    if (!mounted || isLoading || authError || !protectedRoute) return;
    if (!currentUser) {
      router.replace('/login');
    } else if (needsOnboarding && pathname !== '/onboarding') {
      router.replace('/onboarding');
    } else if (!needsOnboarding && pathname === '/onboarding') {
      router.replace('/home');
    }
  }, [mounted, isLoading, authError, protectedRoute, currentUser, needsOnboarding, pathname, router]);

  const [showAuthModal, setShowAuthModal] = useState(false);

  const isActive = (path: string) => {
    if (pathname === path) return true;
    if (path !== '/' && pathname.startsWith(path + '/')) return true;
    if (path === '/matches' && pathname.startsWith('/chat/')) return true;
    return false;
  };

  // Paths that should display the sidebar and bottom navigation
  const isAuthenticatedPath =
    pathname === '/home' ||
    pathname === '/discover' ||
    pathname === '/matches' ||
    pathname === '/confessions' ||
    pathname === '/notifications' ||
    pathname === '/playground' ||
    pathname.startsWith('/profile') ||
    pathname.startsWith('/chat') ||
    pathname.startsWith('/sparx');

  const isPublicConfessions = pathname === '/confessions' && !currentUser;

  // Determine if we should show the StarField background animation
  const showStars =
    ['/home', '/matches', '/notifications', '/confessions', '/discover', '/vs-omegle'].includes(pathname) ||
    pathname.startsWith('/campus') ||
    pathname.startsWith('/vs');

  if (authError && (protectedRoute || ['/', '/login', '/auth/callback'].includes(pathname))) {
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-black px-6 text-center text-white">
        <div className="max-w-sm">
          <Ghost aria-hidden="true" className="mx-auto mb-5 h-10 w-10 text-neon" />
          <h1 role="alert" className="text-xl font-bold">Couldn’t load your profile</h1>
          <p className="mt-2 text-sm text-gray-300">Your saved details are safe. Check your connection and try again.</p>
          <button className="mt-6 w-full rounded-full bg-neon py-3 font-semibold text-black" onClick={retryAuth}>Try again</button>
          <button className="mt-2 px-4 py-3 text-sm text-gray-300" onClick={logout}>Sign out</button>
        </div>
      </main>
    );
  }

  if (protectedRoute && (isLoading || !currentUser || (needsOnboarding && pathname !== '/onboarding'))) {
    return <LoadingState message="Loading your profile…" className="fixed inset-0 bg-black" />;
  }

  if (!mounted || (!currentUser && !isPublicConfessions) || !isAuthenticatedPath) {
    return <>{children}</>;
  }

  const handleNavClick = (path: string) => {
    if (!currentUser && path !== '/confessions') {
      setShowAuthModal(true);
    } else {
      router.push(path);
    }
  };

  const incomplete = !!currentUser && !needsOnboarding && profileCompletion(currentUser).missing.length > 0;
  const profileLabel = incomplete ? 'Profile, details incomplete' : 'Profile';
  const navItems = [
    { path: '/home', icon: Home, label: 'Home' },
    { path: '/discover', icon: SearchIcon, label: 'Discover', entry: motion.discoverEntry },
    { 
      path: '/playground', 
      icon: PLAYGROUND_CONFIG.isLocked ? LockIcon : Gamepad2,
      label: 'Playground',
      entry: motion.playEntry
    },
    { path: '/matches', icon: MessageCircle, label: 'Messages', badge: unreadMessageCount > 0 ? unreadMessageCount : undefined },
    { path: '/notifications', icon: BellIcon, label: 'Notifications', isPulse: unreadCount > 0 },
    { path: '/confessions', icon: MessageSquarePlus, label: 'Confessions' },
    { path: '/sparx', icon: Zap, label: 'Sparx' },
    { path: '/profile', icon: User, label: 'Profile', isProfile: true },
  ];

  const isHome = pathname === '/home';

  return (
    <div className="flex h-[100dvh] bg-black text-white font-sans overflow-hidden selection:bg-neon selection:text-white">
      {/* Desktop Sidebar Placeholder to prevent layout shift */}
      {!isFullscreen && (
        <div className="hidden md:block shrink-0 h-full bg-black z-10 w-[245px]" />
      )}

      {/* Desktop Sidebar (Instagram Web Style) */}
      {!isFullscreen && (
        <aside className={`${motion.sidebar} hidden md:flex flex-col bg-black z-50 absolute left-0 top-0 bottom-0 w-[245px] border-r border-[#262626]`}>
        <div className="w-full flex flex-col h-full">
          {/* Brand Header */}
          <div className="px-6 pt-9 pb-6 flex justify-start">
            <div
              role="button"
              tabIndex={0}
              className="group flex items-center cursor-pointer select-none gap-3"
              onClick={() => handleNavClick('/home')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleNavClick('/home'); } }}
              aria-label="Go to home"
            >
              <div className="relative shrink-0">
                <Ghost className="w-7 h-7 text-neon drop-shadow-[0_0_8px_rgba(255,0,127,0.5)]" />
                <Sparkles className="w-3 h-3 text-white absolute -top-1 -right-1" />
              </div>
              <div className="flex flex-col overflow-hidden whitespace-nowrap">
                <span className="text-2xl font-bold text-white tracking-tight leading-none flex gap-1">
                  <span>Othr</span>
                  <span className="text-neon">Halff</span>
                </span>
                <span className="text-[8.5px] font-semibold text-neutral-500 tracking-[0.25em] uppercase pt-0.5">
                  Campus Connect
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Items (Instagram Style) */}
          <nav className="flex-1 px-3 space-y-1 overflow-y-auto custom-scrollbar overflow-x-hidden">
            {navItems.map((item: any) => {
              const active = isActive(item.path);

              return (
                <button
                  key={item.path}
                  aria-label={item.isProfile ? profileLabel : undefined}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleNavClick(item.path)}
                  className={`w-full h-12 px-3.5 my-0.5 rounded-xl flex items-center gap-4 text-[15px] transition-all duration-150 select-none group active:scale-[0.98] ${
                    active
                      ? 'text-white font-bold bg-white/[0.08]'
                      : 'text-neutral-200 font-normal hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  <div className={`relative shrink-0 flex items-center justify-center ${item.entry || ''}`}>
                    {item.isProfile ? (
                      <div className={`${motion.avatar} w-6 h-6 rounded-full overflow-hidden transition-all duration-150 ${
                        active ? 'ring-2 ring-white ring-offset-2 ring-offset-black' : 'border border-neutral-700'
                      }`}>
                        {currentUser?.avatar ? (
                          <img src={getOptimizedUrl(currentUser.avatar, 64)} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={handleImageError} />
                        ) : (
                          <div className="w-full h-full bg-neutral-800 flex items-center justify-center text-[10px] font-bold text-white">
                            {currentUser?.anonymousId ? currentUser.anonymousId.slice(-2) : '??'}
                          </div>
                        )}
                      </div>
                    ) : (
                      <item.icon
                        aria-hidden="true"
                        className={`w-6 h-6 ${
                          active ? 'stroke-[2.5] text-white' : 'stroke-[1.75] text-neutral-200 group-hover:text-white'
                        }`}
                      >
                        {item.path === '/matches' && (
                          <TypingDots />
                        )}
                      </item.icon>
                    )}

                    {item.isProfile && incomplete && <span className="absolute -top-1 -right-1 flex"><ProfileDot /></span>}
                    {/* Instagram-style badge directly on the icon */}
                    {item.badge ? (
                      <span className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 bg-[#ff007f] text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-md">
                        {item.badge}
                      </span>
                    ) : item.isPulse ? (
                      <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#ff007f] ring-2 ring-black" />
                    ) : null}
                  </div>

                  <span className={`truncate tracking-normal ${active ? 'font-bold text-white' : 'font-normal text-neutral-200'}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Instagram-style Bottom "More" Button */}
          <div className="p-3 border-t border-[#262626]">
            <button
              onClick={() => handleNavClick('/profile')}
              className="w-full h-12 px-3.5 rounded-xl flex items-center gap-4 text-[15px] font-normal text-neutral-200 hover:text-white hover:bg-white/[0.05] transition-all duration-150 select-none group active:scale-[0.98]"
            >
              <Menu className="w-6 h-6 shrink-0 stroke-[1.75] text-white" />
              <span>More</span>
            </button>
          </div>
        </div>
      </aside>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative min-w-0 bg-black">
        {showStars && <StarField />}
        
        {/* Mobile Top-Left Profile Picture */}
        {isHome && currentUser && (
          <div className="md:hidden absolute top-4 left-4 z-50">
            <button 
              onClick={() => handleNavClick('/profile')} 
              className="relative block rounded-full shadow-lg"
              aria-label={incomplete ? profileLabel : "Go to your profile"}
            >
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-gray-700 active:scale-95 transition-transform duration-200 bg-gray-900">
                {currentUser?.avatar ? (
                  <img src={getOptimizedUrl(currentUser.avatar, 64)} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={handleImageError} />
                ) : (
                  <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">{currentUser?.anonymousId ? currentUser.anonymousId.slice(-2) : '??'}</span>
                  </div>
                )}
              </div>
              {incomplete ? <span className="absolute top-0 right-0 flex"><ProfileDot /></span> :
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-black rounded-full shadow-md" />}
            </button>
          </div>
        )}

        <div className={`flex-1 relative w-full h-full z-10 bg-transparent layout-content-wrapper ${
          (pathname.startsWith('/sparx/music/admin') || !isAuthenticatedPath) ? 'overflow-y-auto' : 'overflow-hidden'
        }`}>
          {children}
        </div>

        {/* Mobile Bottom Nav */}
        {!isFullscreen && !(
          pathname.startsWith('/chat') ||
          (pathname === '/discover' && isDiscoverMatchmaking) ||
          pathname.startsWith('/sparx/cinema') ||
          pathname.startsWith('/sparx/music')
        ) && (
          <nav onClickCapture={replayNavMotion} className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-black/95 backdrop-blur-md border-t border-[#262626] pb-safe h-14 flex items-center justify-around px-2">
            {/* 1. Home */}
            <button
              onClick={() => handleNavClick('/home')}
              aria-current={isActive('/home') ? 'page' : undefined}
              className="flex items-center justify-center p-2 text-white motion-safe:active:scale-90 motion-safe:transition-transform"
              aria-label="Home"
            >
              <Home className={`w-6 h-6 ${isActive('/home') ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
            </button>

            {/* 2. Discover */}
            <button
              onClick={() => handleNavClick('/discover')}
              aria-current={isActive('/discover') ? 'page' : undefined}
              className="flex items-center justify-center p-2 text-white"
              aria-label="Discover"
            >
              <SearchIcon className={`w-6 h-6 ${isActive('/discover') ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
            </button>

            {/* 3. Confessions (Create) */}
            <button
              onClick={() => handleNavClick('/confessions')}
              aria-current={isActive('/confessions') ? 'page' : undefined}
              className="flex items-center justify-center p-2 text-white motion-safe:active:scale-90 motion-safe:transition-transform"
              aria-label="Confessions"
            >
              <MessageSquarePlus className={`w-6 h-6 ${isActive('/confessions') ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
            </button>

            {/* 4. Messages (DMs) */}
            <button
              onClick={() => handleNavClick('/matches')}
              aria-current={isActive('/matches') ? 'page' : undefined}
              className="relative flex items-center justify-center p-2 text-white motion-safe:active:scale-90 motion-safe:transition-transform"
              aria-label="Messages"
            >
              <MessageCircle className={`w-6 h-6 ${isActive('/matches') ? 'stroke-[2.5]' : 'stroke-[1.75]'}`}>
                <TypingDots />
              </MessageCircle>
              {unreadMessageCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 bg-[#ff007f] text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-md">
                  {unreadMessageCount}
                </span>
              )}
            </button>

            {/* 5. Profile */}
            <button
              onClick={() => handleNavClick('/profile')}
              aria-current={isActive('/profile') ? 'page' : undefined}
              className="flex items-center justify-center p-2 motion-safe:active:scale-90 motion-safe:transition-transform"
              aria-label={profileLabel}
              style={{ position: 'relative' }}
            >
              {incomplete && <span className="absolute top-1 right-1 flex"><ProfileDot /></span>}
              <div className={`${motion.avatar} w-6 h-6 rounded-full overflow-hidden transition-all duration-150 ${
                isActive('/profile') ? 'ring-2 ring-white ring-offset-2 ring-offset-black' : 'border border-neutral-700'
              }`}>
                {currentUser?.avatar ? (
                  <img src={getOptimizedUrl(currentUser.avatar, 64)} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={handleImageError} />
                ) : (
                  <div className="w-full h-full bg-neutral-800 flex items-center justify-center text-[9px] font-bold text-white">
                    {currentUser?.anonymousId ? currentUser.anonymousId.slice(-2) : '??'}
                  </div>
                )}
              </div>
            </button>
          </nav>
        )}
      </main>

      {/* Global Video Call Overlay */}
      {isCallActive && (
        <VideoCall
          appId={appId}
          channelName={channelName}
          token={token}
          onLeave={endCall}
          partnerName={partnerName}
          partnerAvatar={partnerAvatar || ''}
          callType={callType}
          callSessionId={callSessionId}
        />
      )}

      {/* Incoming Call Modal Overlay */}
      {incomingCall && (
        <IncomingCallModal
          callerName={incomingCall.callerName}
          callerAvatar={incomingCall.callerAvatar}
          onAccept={acceptCall}
          onReject={rejectCall}
          isVideoCall={incomingCall.callType === 'video'}
        />
      )}

      {/* Outgoing Call Modal Overlay */}
      {outgoingCall && (
        <OutgoingCallModal
          receiverName={outgoingCall.receiverName}
          receiverAvatar={outgoingCall.receiverAvatar}
          onCancel={cancelOutgoingCall}
          isVideoCall={outgoingCall.callType === 'video'}
        />
      )}
      <AuthPromptModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
      {!isDiscoverMatchmaking && !isCallActive && !incomingCall && !outgoingCall &&
        pathname !== '/notifications' && pathname !== '/matches' && !pathname.startsWith('/chat/') &&
        <PushNotificationModal />}
      <FloatingMusicMiniPlayer />
    </div>
  );
};

export default AppLayout;
