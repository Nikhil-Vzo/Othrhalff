import { authService } from '../../src/services/auth';

const mockSignOut = jest.fn();
jest.mock('../../src/lib/supabase', () => ({
  SUPABASE_AUTH_STORAGE_KEY: 'sb-othrhalff-test-auth-token',
  supabase: { auth: { signOut: (...args: unknown[]) => mockSignOut(...args) } },
}));

const projectKey = 'sb-othrhalff-test-auth-token';
const unrelatedKey = 'sb-other-project-auth-token';

describe('authService.logout', () => {
  beforeEach(() => {
    mockSignOut.mockReset().mockResolvedValue({ error: null });
    localStorage.setItem('otherhalf_session', '{"id":"student"}');
    localStorage.setItem(projectKey, 'original session');
    localStorage.setItem(unrelatedKey, 'unrelated session');
  });

  afterEach(() => {
    jest.restoreAllMocks();
    localStorage.clear();
  });

  it('keeps the default sign-out scope and leaves other projects alone', async () => {
    await authService.logout();
    expect(mockSignOut).toHaveBeenCalledWith();
    expect(localStorage.getItem('otherhalf_session')).toBeNull();
    expect(localStorage.getItem(projectKey)).toBeNull();
    expect(localStorage.getItem(unrelatedKey)).toBe('unrelated session');
  });

  it('still requests sign-out if the browser blocks access to localStorage', async () => {
    jest.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Storage denied', 'SecurityError');
    });
    await expect(authService.logout()).resolves.toBeUndefined();
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });

  it('still requests sign-out if a cache removal throws', async () => {
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new DOMException('Storage denied', 'SecurityError');
    });
    await expect(authService.logout()).resolves.toBeUndefined();
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });

  it.each(['returns an error', 'throws'])('clears only this session when sign-out %s', async failure => {
    const error = new Error('Network unavailable');
    if (failure === 'throws') mockSignOut.mockRejectedValueOnce(error);
    else mockSignOut.mockResolvedValueOnce({ error });

    await authService.logout();

    expect(localStorage.getItem('otherhalf_session')).toBeNull();
    expect(localStorage.getItem(projectKey)).toBeNull();
    expect(localStorage.getItem(unrelatedKey)).toBe('unrelated session');
  });

  it('does not erase a new session obtained while sign-out was in progress', async () => {
    mockSignOut.mockImplementationOnce(async () => {
      localStorage.setItem(projectKey, 'new session');
      localStorage.setItem('otherhalf_session', '{"id":"new student"}');
      return { error: new Error('Network unavailable') };
    });
    await authService.logout();
    expect(localStorage.getItem(projectKey)).toBe('new session');
    expect(localStorage.getItem('otherhalf_session')).toBe('{"id":"new student"}');
  });
});
