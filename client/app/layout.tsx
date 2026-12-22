import React from 'react';
import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Providers } from './providers';
import PageViewTracker from './PageViewTracker';
import { AppLayout } from '../src/layouts/AppLayout';
import '../src/index.css';

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://www.othrhalff.in'),
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Othrhalff',
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
  formatDetection: {
    telephone: false,
  },
  title: {
    default: 'Othrhalff – Anonymous College Confessions, Study Partners & Campus Community',
    template: '%s | Othrhalff'
  },
  description: "Meet college students on your campus for study sessions, gym partners, real friendships, anonymous confessions, 24-hour Sparx stories, and authentic campus belonging.",
  keywords: [
    'othrhalff',
    'othr halff',
    'campus connection app',
    'college social network',
    'university friends finder',
    'anonymous campus confessions',
    'college study partner app',
    'gym partner finder campus',
    'student community app India',
    'campus radar',
    'sparx stories college',
    'college meetup app'
  ],
  authors: [{ name: 'Othrhalff Team' }],
  creator: 'Othrhalff',
  applicationName: 'Othrhalff',
  icons: {
    icon: [
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
      { url: '/favicon.webp', type: 'image/webp' },
      { url: '/favicon.png', type: 'image/png' },
      { url: '/favicon.ico' },
    ],
    shortcut: '/favicon.ico',
    apple: '/icons/icon-192x192.png',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://www.othrhalff.in',
    siteName: 'Othrhalff',
    title: 'Othrhalff – Anonymous College Confessions, Study Partners & Campus Community',
    description: "Meet college students on your campus for study sessions, gym partners, real friendships, anonymous confessions, and authentic campus belonging.",
    images: [
      {
        url: 'https://www.othrhalff.in/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Othrhalff Campus Connections & Community',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Othrhalff – Anonymous College Confessions, Study Partners & Campus Community',
    description: 'Meet college students on your campus for study sessions, gym partners, real friendships, anonymous confessions, and authentic community.',
    creator: '@othrhalff',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
  // NOTE: no site-wide `alternates.canonical` here — a canonical on the root
  // layout is inherited by every child page that lacks its own metadata, which
  // made /discover, /confessions, /reddit etc. declare themselves duplicates of
  // the homepage ("Alternate page with proper canonical tag" in Search Console).
  // Canonicals belong on leaf pages only.
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID || 'G-1SMGFPR49Z';

  return (
    <html lang="en">
      <head>
        <link rel="alternate" type="text/plain" href="/llms.txt" title="Othrhalff AI summary" />
        <link rel="alternate" type="text/plain" href="/llms-full.txt" title="Othrhalff full knowledge base" />
        {/* Google Analytics (GA4) Tag */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            if (window.location.hostname === 'www.othrhalff.in') {
              window.dataLayer = window.dataLayer || [];
              window.gtag = function(){window.dataLayer.push(arguments);};
              const params = new URLSearchParams(window.location.search);
              const page = new URL(window.location.pathname, window.location.origin);
              for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
                const value = params.get(key);
                if (value && /^[a-zA-Z0-9_-]{1,64}$/.test(value)) page.searchParams.set(key, value);
              }
              window.gtag('js', new Date());
              window.gtag('config', '${gaId}', { page_path: page.pathname, page_location: page.href });
            }
          `}
        </Script>
      </head>
      <body>
        <Providers>
          <AppLayout>
            <PageViewTracker />
            {children}
          </AppLayout>
        </Providers>
      </body>
    </html>
  );
}
