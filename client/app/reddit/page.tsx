import type { Metadata } from 'next';
import { RedditHub } from '../../src/seo/views/RedditHub';

export const metadata: Metadata = {
  title: 'Student Q&A & Campus Community Questions',
  description:
    'Honest, plain-language answers to common student questions about Othrhalff — how sign-in works, anonymous confessions, campus hubs, and how it compares to other apps.',
  alternates: {
    canonical: 'https://www.othrhalff.in/reddit',
  },
  openGraph: {
    title: 'Student Q&A & Campus Community Questions',
    description:
      'Straight answers to common questions college students ask about Othrhalff, campus confession boards, and finding study partners.',
    url: 'https://www.othrhalff.in/reddit',
    type: 'website',
    images: [
      {
        url: 'https://www.othrhalff.in/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Othrhalff Student Q&A',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Student Q&A & Campus Community Questions',
    description:
      'Honest answers on how Othrhalff works, anonymous confessions, campuses, and app comparisons.',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      name: 'Othrhalff Student Q&A',
      url: 'https://www.othrhalff.in/reddit',
      description:
        'Plain-language answers to common student questions about Othrhalff, campus hubs, confessions, and alternatives.',
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: 'https://www.othrhalff.in',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Student Q&A',
          item: 'https://www.othrhalff.in/reddit',
        },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is Othrhalff in one sentence?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Othrhalff is a campus-focused web community where college students can browse university hubs, read and post anonymous thoughts, explore personality archetypes, and meet peers for study sessions or conversations.',
          },
        },
        {
          '@type': 'Question',
          name: 'How do you sign in — do I need a .edu email?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No. You can sign in with Google or an email magic link, so students at colleges that do not issue .edu addresses can still participate.',
          },
        },
        {
          '@type': 'Question',
          name: 'How do anonymous campus confessions work?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Posts on the confessions feed and campus tea boards do not show your public profile name or avatar. Reporting tools and published guidelines help keep threads respectful and safe from doxxing.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does Othrhalff compare to Omegle, Yik Yak, or swipe apps?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Othrhalff runs in any web browser across 120 campus hubs, combining honest confession boards, personality archetype guides, and account-based conversations rather than unmoderated random video skips or GPS-only feeds.',
          },
        },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <RedditHub />
    </>
  );
}
