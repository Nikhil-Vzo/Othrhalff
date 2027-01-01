import React, { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { getAuthErrorRedirect } from '../lib/authRedirect';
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
  authError: boolean;
  retryAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function completeCacheFor(id: string) {
  const cached = authService.getCurrentUser();
  if (cached?.id !== id) return null;
  try {
    return isProfileComplete(cached) ? cached : null;
  } catch {
    // Valid JSON can still contain fields of the wrong type.
    return null;
  }
}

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
  // Establish the session before choosing a route. A cached profile can be
  // incomplete, out of date, or left over from another account.
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [countdownRevision, setCountdownRevision] = useState<number | null>(null);
  const needsOnboarding = !!currentUser && !isProfileComplete(currentUser);

  // Invalidate reads on account changes, retries and successful saves.
  const authRevision = useRef(0);
  const activeAccount = useRef<string | null>(null);
  const profileRef = useRef<UserProfile | null>(null);

  const applyProfile = useCallback((profile: UserProfile | null) => {
    profileRef.current = profile;
    setCurrentUser(prev => isUserEqual(prev, profile) ? prev : profile);
    if (profile) safeSetSessionStorage(JSON.stringify(profile));
  }, []);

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

  const clearSWToken = useCallback(() => {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.ready.then(reg => {
      if (reg.active) reg.active.postMessage({ type: 'CLEAR_AUTH_TOKEN' });
    }).catch(() => { });
  }, []);

  const clearAllCaches = useCallback(() => {
    try { sessionStorage.clear(); } catch { /* Storage may be disabled. */ }
    try {
      const prefixes = ['otherhalf_', 'othrhalff_', 'deleted_messages_', 'cleared_chat_'];
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && (prefixes.some(prefix => key.startsWith(prefix)) || key === 'viewed_glimpse_ids')) {
          localStorage.removeItem(key);
        }
      }
    } catch { /* Continue clearing the remaining stores. */ }

    for (const table of [db.messages, db.profiles, db.matches, db.outbox, db.playground_settings]) {
      try { void table.clear().catch(() => {}); } catch { /* IndexedDB unavailable. */ }
    }
  }, []);

  const clearSession = useCallback(() => {
    authRevision.current++;
    activeAccount.current = null;
    applyProfile(null);
    setCountdownRevision(null);
    setAuthError(false);
    setIsLoading(false);
    clearAllCaches();
    clearSWToken();
  }, [applyProfile, clearAllCaches, clearSWToken]);

  useEffect(() => {
    const initialRevision = authRevision.current;
    let disposed = false;

    const loadProfile = async (session: Session) => {
      const { user } = session;
      const revision = ++authRevision.current;
      activeAccount.current = user.id;
      setCountdownRevision(null);
      setAuthError(false);
      if (profileRef.current?.id !== user.id) {
        applyProfile(null);
        setIsLoading(true);
      }

      let timeout: ReturnType<typeof setTimeout> | undefined;
      try {
        const { data, error } = await Promise.race([
          supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
          new Promise<never>((_, reject) => {
            timeout = setTimeout(() => reject(new Error('Profile request timed out')), 15000);
          }),
        ]);
        if (revision !== authRevision.current) return;
        if (error || data === undefined || (data !== null && data.id !== user.id)) {
          throw new Error('Profile unavailable');
        }
        if (!data && (isProfileComplete(profileRef.current) || completeCacheFor(user.id))) {
          // A returning student's row unexpectedly disappeared. Never bootstrap
          // a replacement from cached answers or send them back through signup.
          if (!profileRef.current) setAuthError(true);
          return;
        }

        const profile = mapProfileToAppUser(data, user);
        applyProfile(profile);
        // Only a successful empty result can create a baseline for a new user.
        if (!data) void ensureProfileExists(user.id, profile);
      } catch {
        if (revision !== authRevision.current || profileRef.current?.id === user.id) return;
        // A failed read tells us nothing about completion. Only use a complete
        // cache for this session, otherwise let the student retry safely.
        const cached = completeCacheFor(user.id);
        if (cached) {
          applyProfile(cached);
        } else {
          setAuthError(true);
        }
      } finally {
        clearTimeout(timeout);
        if (revision === authRevision.current) setIsLoading(false);
      }
    };

    const receiveSession = (session: Session, event?: AuthChangeEvent) => {
      setCountdownRevision(null);
      if (session.access_token) {
        void subscribeToPushNotifications(session.access_token).catch(() => {});
        void syncTokenToSW();
      }
      if (event === 'TOKEN_REFRESHED' && profileRef.current?.id === session.user.id) return;
      if (new URLSearchParams(window.location.hash.slice(1)).has('access_token')) {
        window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      }
      void loadProfile(session);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (disposed) return;
      if (event === 'SIGNED_OUT') {
        clearSession();
        return;
      }
      // Supabase emits INITIAL_SESSION as well as resolving getSession().
      // Whichever sees a valid session first owns the initial profile read.
      if (event === 'INITIAL_SESSION' && initialRevision !== authRevision.current) return;
      if (session?.user) receiveSession(session, event);
    });

    const initializeAuth = async () => {
      const url = new URL(window.location.href);
      const isCallback = url.pathname === '/auth/callback' || url.searchParams.has('code') ||
        new URLSearchParams(url.hash.slice(1)).has('access_token') || !!getAuthErrorRedirect(url);
      try {
        const { data, error } = await supabase.auth.getSession();
        if (initialRevision !== authRevision.current) return;
        if (error) throw error;
        if (data.session?.user) {
          receiveSession(data.session);
          return;
        }
        if (!isCallback && authService.getCurrentUser()) {
          const refreshed = await supabase.auth.refreshSession();
          if (initialRevision !== authRevision.current) return;
          if (refreshed.data.session?.user) {
            receiveSession(refreshed.data.session);
            return;
          }
          if (refreshed.error && refreshed.error.name !== 'AuthSessionMissingError') throw refreshed.error;
          setCountdownRevision(initialRevision);
          return;
        }
        setIsLoading(false);
      } catch {
        if (initialRevision !== authRevision.current) return;
        setAuthError(true);
        setIsLoading(false);
      }
    };

    void initializeAuth();
    return () => {
      disposed = true;
      authRevision.current++;
      subscription.unsubscribe();
    };
  }, [attempt, applyProfile, clearSession, syncTokenToSW]);

  const retryAuth = useCallback(() => {
    authRevision.current++;
    setAuthError(false);
    setIsLoading(true);
    setAttempt(value => value + 1);
  }, []);

  // Called only with a profile confirmed by Supabase, never an unsaved draft.
  const acceptProfile = useCallback((user: UserProfile) => {
    if (activeAccount.current !== user.id) return;
    authRevision.current++;
    setIsLoading(false);
    setAuthError(false);
    applyProfile(user);
    void syncTokenToSW();
  }, [applyProfile, syncTokenToSW]);

  const handleCountdownComplete = useCallback(() => {
    if (countdownRevision !== authRevision.current || activeAccount.current) return;
    // Supabase already reported no session. A delayed remote sign-out here
    // could revoke a new session opened in another tab.
    clearSession();
    router.replace('/login');
  }, [clearSession, countdownRevision, router]);

  const logout = useCallback(async () => {
    clearSession();
    try {
      await authService.logout();
    } catch {
      console.warn('[AuthContext] Unable to finish signing out.');
    }
    if (!activeAccount.current) router.replace('/login');
  }, [clearSession, router]);

  const updateProfile = useCallback((updates: Partial<UserProfile> & { id: string }) => {
    const prev = profileRef.current;
    if (prev && prev.id === updates.id) acceptProfile({ ...prev, ...updates });
  }, [acceptProfile]);

  const authContextValue = useMemo(() => ({
    currentUser, acceptProfile, logout, updateProfile, isAuthenticated: !!currentUser,
    isLoading, needsOnboarding, authError, retryAuth
  }), [currentUser, acceptProfile, logout, updateProfile, isLoading, needsOnboarding, authError, retryAuth]);

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
      {countdownRevision !== null && (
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
