'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Fires a GA4 page_view on every client-side route change.
 * Mount once in the root layout — the initial page load is already
 * tracked by the gtag config snippet, so this skips the first render.
 */
export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.__pageViewTrackerInitialized) {
      // initial load: the inline gtag('config', ...) in layout.tsx already logged it
      window.__pageViewTrackerInitialized = true;
      return;
    }
    window.gtag?.('event', 'page_view', {
      page_path: pathname,
      page_title: document.title,
      page_location: window.location.origin + pathname,
    });
  }, [pathname]);

  useEffect(() => {
    if (pathname !== '/' && !/^\/(blog|vs|vibe|tea|campus|compatibility|confessions)(\/|$)/.test(pathname)) return;
    function trackLink(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (!link || link.origin !== window.location.origin || link.pathname === pathname) return;
      if (link.getAttribute('aria-haspopup') === 'dialog') return;
      const section = link.pathname.split('/')[1];
      if (!['vs', 'vibe', 'blog', 'login', 'campus', 'tea', 'confessions', 'sparx', 'compatibility'].includes(section)) return;
      // Use public route categories only. Never send query strings or quiz answers.
      window.gtag?.('event', 'guide_click', {
        content_group: pathname.split('/')[1] || 'landing',
        destination_group: section
      });
    }
    document.addEventListener('click', trackLink, true);
    return () => document.removeEventListener('click', trackLink, true);
  }, [pathname]);

  return null;
}
