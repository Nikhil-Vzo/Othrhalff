// Analytics must never turn a successful auth or share into an error.
export function growthEvent(
  name: 'login_start' | 'login' | 'onboarding_complete' | 'quiz_complete' | 'share' | 'login_intent'
    | 'campus_finder_open' | 'icebreaker_play',
  method?: 'Google' | 'MagicLink' | 'native' | 'clipboard'
) {
  try {
    window.gtag?.('event', name, {
      ...(method && { method }),
      ...(name === 'share' && { content_type: 'campus_quiz' }),
    });
  } catch { /* Analytics is optional. */ }
}
