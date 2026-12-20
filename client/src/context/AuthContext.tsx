import React, { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { UserProfile } from '../types';
import { authService } from '../services/auth';
import { supabase } from '../lib/supabase';
import ForceLogoutCountdown from '../components/ForceLogoutCountdown';
import { db } from '../lib/db';
import { subscribeToPushNotifications } from '../services/pushNotifications';
import { ensureProfileExists, isProfileComplete } from '../lib/profileHelper';

interface AuthContextType {
  currentUser: UserProfile | null;
  acceptProfile: (profile: UserProfile) => void;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile> & { id: string }) => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  needsOnboarding: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// STORAGE GUARD: localStorage.setItem throws in Safari private mode / when
// quota is full. Previously that exception aborted the auth-state handler
// mid-flight (user state set but needsOnboarding never updated). Degrade
// gracefully instead — the session cache is a performance hint, not source of truth.
const safeSetSessionStorage = (serialized: string) => {
  try {
    localStorage.setItem('otherhalf_session', serialized);
  } catch (err) {
    console.warn('[AuthContext] Unable to persist session to localStorage:', err);
  }
};

export const mapProfileToAppUser = (profile: any, sessionUser?: any): UserProfile => ({
  id: profile?.id || sessionUser?.id || '',
  username: profile?.username || undefined,
  anonymousId: profile?.anonymous_id || '',
  realName: profile?.real_name || sessionUser?.user_metadata?.full_name || sessionUser?.user_metadata?.name || '',
  gender: profile?.gender || '',
  university: profile?.university || '',
  universityEmail: profile?.university_email || sessionUser?.email || '',
  branch: profile?.branch || '',
  year: profile?.year || '1st Year',
  batch: profile?.batch,
  interests: profile?.interests || [],
  lookingFor: profile?.looking_for || [],
  bio: profile?.bio || '',
  age: profile?.age ?? null,
  dob: profile?.dob || '',
  isVerified: !!profile?.is_verified,
  avatar: profile?.avatar || sessionUser?.user_metadata?.avatar_url || sessionUser?.user_metadata?.picture || '',
  isPremium: !!profile?.is_premium
});

const isUserEqual = (a: UserProfile | null, b: UserProfile | null): boolean => {
  if (a === b) return true;
  if (!a || !b) return false;
  return a.id === b.id &&
    a.username === b.username &&
    a.realName === b.realName &&
    a.gender === b.gender &&
    a.university === b.university &&
    a.universityEmail === b.universityEmail &&
    a.branch === b.branch &&
    a.year === b.year &&
    a.batch === b.batch &&
    a.bio === b.bio &&
    a.age === b.age &&
    a.dob === b.dob &&
    a.isVerified === b.isVerified &&
    a.avatar === b.avatar &&
    a.isPremium === b.isPremium &&
    JSON.stringify(a.interests) === JSON.stringify(b.interests) &&
    JSON.stringify(a.lookingFor) === JSON.stringify(b.lookingFor);
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    if (typeof window !== 'undefined') {
      return authService.getCurrentUser();
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(() => {
    if (typeof window !== 'undefined') {
      const isOAuthCallback =
        window.location.hash.includes('access_token=') ||
        window.location.hash.includes('error=') ||
        window.location.search.includes('code=');
      if (isOAuthCallback) return true;
      return !authService.getCurrentUser();
    }
    return true;
  });
  const [showLogoutCountdown, setShowLogoutCountdown] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const cached = authService.getCurrentUser();
      if (cached) {
        return !isProfileComplete(cached);
      }
    }
    return true;
  });

  // A slow session read must not replace a newer sign-in, sign-out or save.
  const authRevision = useRef(0);
  const activeAccount = useRef<string | null>(currentUser?.id ?? null);

  // Sync Supabase access token to the service worker's IndexedDB
  const syncTokenToSW = useCallback(async () => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    try {
      const reg = await navigator.serviceWorker.ready;
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token && reg.active) {
        reg.active.postMessage({ type: 'SET_AUTH_TOKEN', token: session.access_token });
      }
    } catch (e) {
      console.warn('[SW] Token sync failed:', e);
    }
  }, []);

  // Load from DB on mount (Optimized: Cache-First) & Listen for Auth State Changes
  useEffect(() => {
    if (!supabase) return;

    // Never restore a different account's cache or overwrite a profile from cache.
    const receiveProfile = (user: { id: string }, profile: unknown, error: unknown) => {
      activeAccount.current = user.id;
      const cached = error ? authService.getCurrentUser() : null;
      const appUser = cached?.id === user.id ? cached : mapProfileToAppUser(profile, user);
      setCurrentUser(prev => isUserEqual(prev, appUser) ? prev : appUser);
      safeSetSessionStorage(JSON.stringify(appUser));
      setNeedsOnboarding(!isProfileComplete(appUser));
      if (!profile && !error) void ensureProfileExists(user.id, appUser);
    };

    // Listen for real-time Auth State changes (OAuth redirects, token refresh, login/logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log(`[AuthContext] Auth event: ${event}`);

      // If this is a background token refresh and we already have a user, DO NOT query DB or re-render!
      if (event === 'TOKEN_REFRESHED' && session?.user && session.user.id === authService.getCurrentUser()?.id) {
        if (session?.access_token) {
          subscribeToPushNotifications(session.access_token).catch(() => { });
          syncTokenToSW();
        }
        return;
      }

      if (!session?.user && event !== 'SIGNED_OUT') return;
      if (session?.user && activeAccount.current !== session.user.id) {
        setCurrentUser(null);
        setIsLoading(true);
      }
      activeAccount.current = session?.user.id ?? null;
      const revision = ++authRevision.current;
      const isOAuthRedirect = typeof window !== 'undefined' &&
        (window.location.hash.includes('access_token=') || window.location.search.includes('code='));

      // Only show loading for first-time / blocking auth transitions (INITIAL_SESSION or SIGNED_IN without a cached user, or active OAuth redirect)
      const shouldShowLoading = (!authService.getCurrentUser() && (event === 'INITIAL_SESSION' || event === 'SIGNED_IN')) || isOAuthRedirect;

      try {
        if (session?.user) {
          if (shouldShowLoading) {
            setIsLoading(true);
          }

          if (session.access_token) {
            subscribeToPushNotifications(session.access_token).catch(() => { });
            syncTokenToSW();
          }

          if (typeof window !== 'undefined' && window.location.hash.includes('access_token=')) {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }

          const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle();

          if (revision === authRevision.current) receiveProfile(session.user, profile, error);
        } else if (event === 'SIGNED_OUT') {
          setCurrentUser(null);
          localStorage.removeItem('otherhalf_session');
          setNeedsOnboarding(false);
          if (typeof window !== 'undefined' && window.location.pathname !== '/login' && window.location.pathname !== '/') {
            router.replace('/login');
          }
        }
      } catch (err) {
        console.error('[AuthContext] Error loading user profile on auth change:', err);
      } finally {
        if (revision === authRevision.current) {
          setIsLoading(false);
        }
      }
    });

    const revision = authRevision.current;

    const initializeAuth = async () => {
      const localUser = authService.getCurrentUser();
      const isOAuthCallback = typeof window !== 'undefined' &&
        (window.location.hash.includes('access_token=') ||
          window.location.hash.includes('error=') ||
          window.location.search.includes('code='));

      try {
        let isAborted = false;
        const { data: { session } } = await supabase.auth.getSession().catch(err => {
          if (err.name === 'AbortError' || err.message?.includes('AbortError')) {
            isAborted = true;
          } else {
            throw err;
          }
          return { data: { session: null } };
        });

        let activeSession = session;
        if (!activeSession && localUser && !isAborted && !isOAuthCallback) {
          const { data: refreshData } = await supabase.auth.refreshSession().catch(err => {
            if (err.name === 'AbortError' || err.message?.includes('AbortError')) {
              isAborted = true;
            } else {
              throw err;
            }
            return { data: { session: null } };
          });
          activeSession = refreshData?.session ?? null;
        }

        if (isAborted || revision !== authRevision.current) return;

        if (activeSession?.user) {
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', activeSession.user.id)
            .maybeSingle();

          if (revision === authRevision.current) receiveProfile(activeSession.user, profile, error);
        } else if (localUser && !isOAuthCallback) {
          console.warn('Session expired and refresh failed, showing logout countdown...');
          setShowLogoutCountdown(true);
        }
      } catch (err) {
        console.error('Background auth check failed:', err);
      } finally {
        if (revision === authRevision.current) setIsLoading(false);
      }
    };

    initializeAuth();

    return () => {
      authRevision.current++;
      subscription.unsubscribe();
    };
  }, [syncTokenToSW]);

  const clearSWToken = useCallback(() => {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.ready.then(reg => {
      if (reg.active) reg.active.postMessage({ type: 'CLEAR_AUTH_TOKEN' });
    }).catch(() => { });
  }, []);

  const clearAllCaches = useCallback(() => {
    if (typeof window !== 'undefined') {
      // 1. Clear session storage completely (safe for transient caches)
      sessionStorage.clear();

      // 2. Clear specific user/session-scoped keys from localStorage
      const prefixesToRemove = ['otherhalf_', 'othrhalff_', 'deleted_messages_', 'cleared_chat_'];
      const specificKeysToRemove = ['viewed_glimpse_ids'];

      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key) {
          const shouldRemove = prefixesToRemove.some(prefix => key.startsWith(prefix)) ||
            specificKeysToRemove.includes(key);
          if (shouldRemove) {
            localStorage.removeItem(key);
          }
        }
      }

      // 3. Clear IndexedDB tables
      try {
        db.messages.clear().catch(() => { });
        db.profiles.clear().catch(() => { });
        db.matches.clear().catch(() => { });
        db.outbox.clear().catch(() => { });
        db.playground_settings.clear().catch(() => { });
      } catch (e) {
        console.error('Failed to clear IndexedDB:', e);
      }
    }
  }, []);

  // Called only with a profile confirmed by Supabase, never an unsaved draft.
  const acceptProfile = useCallback((user: UserProfile) => {
    if (activeAccount.current !== user.id) return;
    authRevision.current++;
    setIsLoading(false);
    setCurrentUser(user);
    safeSetSessionStorage(JSON.stringify(user));
    setNeedsOnboarding(!isProfileComplete(user));

    // Sync token to SW for background push notification handling
    syncTokenToSW();
  }, [syncTokenToSW]);

  const handleCountdownComplete = useCallback(() => {
    setShowLogoutCountdown(false);
    setCurrentUser(null);
    clearAllCaches();
    clearSWToken();
    authService.logout();
    router.push('/login');
  }, [clearAllCaches, clearSWToken, router]);

  const logout = useCallback(async () => {
    activeAccount.current = null;
    authRevision.current++;
    setCurrentUser(null);
    clearAllCaches();
    clearSWToken();
    try {
      await authService.logout();
    } catch (err) {
      console.warn('[AuthContext] Error during logout:', err);
    }
    router.replace('/login');
  }, [clearAllCaches, clearSWToken, router]);

  const updateProfile = useCallback((updates: Partial<UserProfile> & { id: string }) => {
    if (activeAccount.current !== updates.id) return;
    setCurrentUser(prev => {
      if (!prev || prev.id !== updates.id) return prev;
      const updatedUser = { ...prev, ...updates };
      safeSetSessionStorage(JSON.stringify(updatedUser));
      return updatedUser;
    });
  }, []);

  const authContextValue = useMemo(() => ({
    currentUser,
    acceptProfile,
    logout,
    updateProfile,
    isAuthenticated: !!currentUser,
    isLoading,
    needsOnboarding
  }), [currentUser, acceptProfile, logout, updateProfile, isLoading, needsOnboarding]);

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
      {showLogoutCountdown && (
        <ForceLogoutCountdown onComplete={handleCountdownComplete} />
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};