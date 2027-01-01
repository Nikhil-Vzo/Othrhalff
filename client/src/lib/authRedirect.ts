const messages = {
  otp_expired: 'This magic link has expired or was already used. Enter your email to get a new link.',
  cancelled: 'Sign-in was cancelled. You can try again when you’re ready.',
  auth_failed: 'We couldn’t sign you in. Try Google again or request a new magic link.',
};

export const LOGIN_CALLBACK_FAILURE = '/login?error=auth_failed';

// Providers can return errors in either the query or the fragment. Only pass
// known codes between pages, never provider messages, tokens or state.
function getAuthError(url: URL): keyof typeof messages | null {
  const hash = new URLSearchParams(url.hash.slice(1));
  const read = (key: string) => url.searchParams.get(key) ?? hash.get(key);
  const error = read('error');
  const code = read('error_code');
  const description = read('error_description');
  if (error === null && code === null && description === null) return null;
  const expiredLink = description && /link|otp/i.test(description) && /expired/i.test(description);
  if (code === 'otp_expired' || error === 'otp_expired' || expiredLink) {
    return 'otp_expired';
  }
  if (error === 'cancelled' || (error === 'access_denied' && (!code || code === 'access_denied'))) {
    return 'cancelled';
  }
  return 'auth_failed';
}

export function getAuthErrorRedirect(url: URL): string | null {
  const error = getAuthError(url);
  return error ? `/login?error=${error}` : null;
}

export function getAuthErrorMessage(url: URL): string | null {
  const error = getAuthError(url);
  return error ? messages[error] : null;
}
