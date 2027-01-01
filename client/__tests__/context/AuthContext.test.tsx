import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { AuthProvider, mapProfileToAppUser, useAuth } from '../../src/context/AuthContext';
import { AppLayout } from '../../src/layouts/AppLayout';
import { authService } from '../../src/services/auth';

const mockRouter = { replace: jest.fn(), push: jest.fn(), prefetch: jest.fn() };
const mockSession = jest.fn();
const mockRefresh = jest.fn();
const mockSignOut = jest.fn();
const mockRead = jest.fn();
const mockGetUser = jest.fn();
let mockListener: (event: string, session: { user: { id: string } } | null) => void;
jest.mock('next/navigation', () => ({ useRouter: () => mockRouter, usePathname: () => window.location.pathname }));
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    auth: {
      onAuthStateChange: (cb: typeof mockListener) => {
        mockListener = cb;
        return { data: { subscription: { unsubscribe: jest.fn() } } };
      },
      getSession: () => mockSession(),
      refreshSession: () => mockRefresh(),
      getUser: () => mockGetUser(),
      signOut: () => mockSignOut()
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: mockRead }) }) })
  }
}));
jest.mock('../../src/context/CallContext', () => ({ useCall: () => ({}) }));
jest.mock('../../src/components/FloatingMusicMiniPlayer', () => ({ FloatingMusicMiniPlayer: () => null }));
jest.mock('../../src/components/StarField', () => ({ StarField: () => null }));
jest.mock('../../src/components/PushNotificationModal', () => ({ PushNotificationModal: () => null }));
jest.mock('../../src/context/NotificationContext', () => ({ useNotifications: () => ({}) }));
jest.mock('../../src/services/pushNotifications', () => ({ subscribeToPushNotifications: async () => {} }));
jest.mock('../../src/lib/db', () => ({ db: new Proxy({}, { get: () => ({ clear: async () => {} }) }) }));

const row = { id: 'a', real_name: 'Alex', age: 22, branch: 'Design', university: 'Example College' };
const partial = { ...row, branch: 'General' };
const session = { user: { id: 'a' } };
const cached = mapProfileToAppUser(row);
const denied = { data: null, error: { message: 'offline' } };
const noSession = { data: { session: null } };
let auth: ReturnType<typeof useAuth>;

function Probe() {
  auth = useAuth();
  return <span data-testid="profile">{auth.currentUser?.id || 'guest'}</span>;
}

function cache(value: unknown) {
  localStorage.setItem('otherhalf_session', JSON.stringify(value));
}

function deferredRead() {
  let finish!: (result: unknown) => void;
  mockRead.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
  return (data: unknown) => act(async () => { finish({ data }); });
}

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  localStorage.clear();
  sessionStorage.clear();
  mockSession.mockResolvedValue({ data: { session } });
  mockRefresh.mockResolvedValue(noSession);
  mockRead.mockResolvedValue({ data: row });
  mockGetUser.mockResolvedValue({ data: { user: null } });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

async function boot(path = '/home') {
  history.replaceState({}, '', path);
  await act(async () => {
    render(<AuthProvider><Probe /><AppLayout><span>Page contents</span></AppLayout></AuthProvider>);
  });
}

async function tickCountdown() {
  for (let i = 0; i < 6; i++) await act(async () => { jest.advanceTimersByTime(1000); });
}

test('an incomplete browser cache never redirects while the returning profile is loading', async () => {
  cache(mapProfileToAppUser(partial));
  const resolve = deferredRead();
  await boot();
  expect(auth.isLoading).toBe(true);
  expect(auth.needsOnboarding).toBe(false);
  expect(auth.currentUser).toBeNull();
  expect(screen.queryByText('Page contents')).toBeNull();
  await resolve(row);
  expect(auth.currentUser?.id).toBe('a');
  expect(screen.getByText('Page contents')).toBeInTheDocument();
  expect(mockRouter.replace).not.toHaveBeenCalled();
});

test.each(['none', 'incomplete', 'wrong account', 'thrown'])('read failure with %s cache never starts setup or writes a placeholder', async kind => {
  if (kind === 'incomplete') cache(mapProfileToAppUser(partial));
  if (kind === 'wrong account') cache({ ...cached, id: 'b' });
  const original = localStorage.getItem('otherhalf_session');
  if (kind === 'thrown') mockRead.mockRejectedValueOnce(new Error('offline'));
  else mockRead.mockResolvedValueOnce(denied);
  await boot();
  expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t load your profile');
  expect(mockGetUser).not.toHaveBeenCalled();
  expect(auth.needsOnboarding).toBe(false);
  expect(auth.currentUser).toBeNull();
  expect(localStorage.getItem('otherhalf_session')).toBe(original);
  await act(async () => { fireEvent.click(screen.getByText('Try again')); });
  expect(auth.currentUser?.realName).toBe('Alex');
  expect(mockRouter.replace).not.toHaveBeenCalled();
});

test('a complete cache may be used when the session matches and the request fails', async () => {
  cache(cached);
  mockRead.mockResolvedValue(denied);
  await boot();
  expect(auth.currentUser).toEqual(cached);
  expect(auth.needsOnboarding).toBe(false);
  expect(mockRouter.replace).not.toHaveBeenCalled();
});

test('a verified incomplete account still goes to onboarding even after a complete cache', async () => {
  cache(cached);
  mockRead.mockResolvedValue({ data: partial });
  await boot();
  expect(mockRouter.replace).toHaveBeenCalledWith('/onboarding');
  expect(mockGetUser).not.toHaveBeenCalled();
});

test('a confirmed missing account can start setup and bootstrap its own row', async () => {
  mockRead.mockResolvedValue({ data: null, error: null });
  await boot();
  expect(mockGetUser).toHaveBeenCalledTimes(1);
  expect(mockRouter.replace).toHaveBeenCalledWith('/onboarding');
});

test('an unexpectedly empty result never recreates a returning student’s profile', async () => {
  cache(cached);
  mockRead.mockResolvedValueOnce({ data: null, error: null });
  await boot();
  expect(screen.getByText('Try again')).toBeInTheDocument();
  expect(mockGetUser).not.toHaveBeenCalled();
  expect(authService.getCurrentUser()?.branch).toBe('Design');
  expect(mockRouter.replace).not.toHaveBeenCalled();
});

test('a hung request can be retried and its late result cannot undo the retry', async () => {
  const finish = deferredRead();
  await boot();
  await act(async () => { jest.advanceTimersByTime(15000); });
  await act(async () => { fireEvent.click(screen.getByText('Try again')); });
  await finish(partial);
  expect(auth.currentUser?.branch).toBe('Design');
  expect(mockRouter.replace).not.toHaveBeenCalled();
});

test('a malformed cache cannot break recovery when the server is offline', async () => {
  cache({ ...cached, branch: 123 });
  mockRead.mockResolvedValueOnce(denied);
  await boot();
  expect(screen.getByText('Try again')).toBeInTheDocument();
  expect(auth.currentUser).toBeNull();
  expect(mockRouter.replace).not.toHaveBeenCalled();
});

test.each(['SIGNED_IN', 'TOKEN_REFRESHED'])('recovery through %s cancels expiry before the profile finishes loading', async event => {
  mockSession.mockResolvedValue(noSession);
  cache(cached);
  await boot();
  expect(screen.getByText(/Updating in 5 seconds/)).toBeInTheDocument();
  const resolve = deferredRead();
  await act(async () => { mockListener(event, session); });
  expect(screen.queryByText(/Updating in/)).toBeNull();
  await tickCountdown();
  await resolve(row);
  expect(mockSignOut).not.toHaveBeenCalled();
  expect(mockRouter.replace).not.toHaveBeenCalled();
  expect(auth.currentUser?.realName).toBe('Alex');
});

test('a genuinely expired session clears old local state and returns to login', async () => {
  mockSession.mockResolvedValue(noSession);
  cache(cached);
  await boot();
  await tickCountdown();
  expect(authService.getCurrentUser()).toBeNull();
  expect(mockRouter.replace).toHaveBeenCalledWith('/login');
  expect(mockSignOut).not.toHaveBeenCalled();
});

test('a delayed profile from the previous account cannot trigger setup after switching accounts', async () => {
  const resolve = deferredRead();
  await boot();
  mockRead.mockResolvedValue({ data: { ...row, id: 'b' } });
  await act(async () => { mockListener('SIGNED_IN', { user: { id: 'b' } }); });
  await resolve(partial);
  expect(auth.currentUser?.id).toBe('b');
  expect(authService.getCurrentUser()?.id).toBe('b');
  expect(mockRouter.replace).not.toHaveBeenCalled();
});

test('late sign-in and initial-session results cannot undo an onboarding save or profile edit', async () => {
  await boot();
  const resolve = deferredRead();
  await act(async () => { mockListener('SIGNED_IN', session); });
  act(() => { auth.acceptProfile(cached); });
  await resolve(partial);
  expect(auth.needsOnboarding).toBe(false);
  const resolveAgain = deferredRead();
  await act(async () => { mockListener('SIGNED_IN', session); });
  act(() => { auth.updateProfile({ id: row.id, branch: 'Music' }); });
  await resolveAgain(partial);
  await act(async () => { mockListener('INITIAL_SESSION', session); });
  expect(auth.currentUser?.branch).toBe('Music');
  expect(mockRead).toHaveBeenCalledTimes(3);
  expect(mockRouter.replace).not.toHaveBeenCalled();
});

test('a background error leaves a verified profile alone even with no local storage', async () => {
  await boot();
  localStorage.clear();
  mockRead.mockResolvedValue(denied);
  await act(async () => { mockListener('SIGNED_IN', session); });
  expect(auth.currentUser?.realName).toBe('Alex');
  expect(auth.needsOnboarding).toBe(false);
  expect(auth.authError).toBe(false);
});

test('sign-out still runs when browser storage is blocked and ignores late reads', async () => {
  await boot();
  const resolve = deferredRead();
  await act(async () => { mockListener('SIGNED_IN', session); });
  const blocked = () => { throw new Error('Storage denied'); };
  jest.spyOn(Storage.prototype, 'clear').mockImplementation(blocked);
  jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(blocked);
  jest.spyOn(Storage.prototype, 'key').mockImplementation(blocked);
  await act(async () => { await auth.logout(); });
  await resolve(row);
  expect(mockSignOut).toHaveBeenCalledTimes(1);
  expect(auth.currentUser).toBeNull();
  expect(mockRouter.replace).toHaveBeenCalledWith('/login');
});

test('the callback owns its own redirect, even when there is no session', async () => {
  mockSession.mockResolvedValue(noSession);
  cache(cached);
  await boot('/auth/callback#error=access_denied');
  expect(mockRefresh).not.toHaveBeenCalled();
  expect(mockRouter.replace).not.toHaveBeenCalled();
  expect(screen.getByText('Page contents')).toBeInTheDocument();
});

test('a transient session error offers retry without blocking public articles', async () => {
  mockSession.mockRejectedValueOnce(new Error('offline'));
  await boot('/blog/example');
  expect(screen.getByText('Page contents')).toBeInTheDocument();
  expect(mockRouter.replace).not.toHaveBeenCalled();
});
