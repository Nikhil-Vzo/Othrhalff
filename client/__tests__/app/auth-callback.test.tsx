import React from 'react';
import { render } from '@testing-library/react';
import AuthCallbackPage from '../../app/auth/callback/page';
import { growthEvent } from '../../src/utils/growth';

const mockRouter = { replace: jest.fn() };
const mockAuth = {
  currentUser: null as { id: string } | null,
  isLoading: true,
  needsOnboarding: false,
};
jest.mock('next/navigation', () => ({ useRouter: () => mockRouter }));
jest.mock('../../src/context/AuthContext', () => ({ useAuth: () => mockAuth }));
jest.mock('../../src/components/LoadingState', () => ({ LoadingState: () => null }));
jest.mock('../../src/utils/growth', () => ({ growthEvent: jest.fn() }));

describe('Sign-in callback', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Object.assign(mockAuth, { currentUser: null, isLoading: true, needsOnboarding: false });
    window.history.replaceState(null, '', '/auth/callback');
  });

  afterEach(() => {
    jest.restoreAllMocks();
    window.sessionStorage.removeItem('oauth_state');
    window.history.replaceState(null, '', '/');
  });

  it.each([
    ['#error=access_denied&error_code=otp_expired&error_description=private', 'otp_expired'],
    ['?error=access_denied&state=private', 'cancelled'],
    ['?error=server_error&error_description=private#access_token=private', 'auth_failed'],
    ['?error=access_denied&error_code=provider_disabled', 'auth_failed'],
  ])('only forwards a known error code for %s', (suffix, code) => {
    window.history.replaceState(null, '', '/auth/callback' + suffix);
    render(<AuthCallbackPage />);
    expect(mockRouter.replace).toHaveBeenCalledWith('/login?error=' + code);
    expect(growthEvent).not.toHaveBeenCalled();
  });

  it('waits for auth to finish before reporting a missing session', () => {
    window.history.replaceState(null, '', '/auth/callback?code=private');
    const { rerender } = render(<AuthCallbackPage />);
    expect(mockRouter.replace).not.toHaveBeenCalled();
    mockAuth.isLoading = false;
    rerender(<AuthCallbackPage />);
    expect(mockRouter.replace).toHaveBeenCalledWith('/login?error=auth_failed');
    expect(growthEvent).not.toHaveBeenCalled();
  });

  it.each(['mismatch', 'blocked storage'])('handles OAuth state %s without a crash', (reason) => {
    window.history.replaceState(null, '', '/auth/callback?state=private');
    window.sessionStorage.setItem('oauth_state', 'expected');
    if (reason === 'blocked storage') {
      jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    }
    render(<AuthCallbackPage />);
    expect(mockRouter.replace).toHaveBeenCalledWith('/login?error=auth_failed');
    expect(growthEvent).not.toHaveBeenCalled();
  });

  it.each<[boolean, string]>([[false, '/home'], [true, '/onboarding']])(
    'waits for the profile decision (needsOnboarding=%s) before redirecting to %s',
    (needsOnboarding, target) => {
      mockAuth.currentUser = { id: 'user' };
      mockAuth.needsOnboarding = true;
      const { rerender } = render(<AuthCallbackPage />);
      expect(mockRouter.replace).not.toHaveBeenCalled();
      Object.assign(mockAuth, { isLoading: false, needsOnboarding });
      rerender(<AuthCallbackPage />);
      expect(mockRouter.replace).toHaveBeenCalledTimes(1);
      expect(mockRouter.replace).toHaveBeenCalledWith(target);
      expect(growthEvent).toHaveBeenCalledWith('login');
    },
  );
});
