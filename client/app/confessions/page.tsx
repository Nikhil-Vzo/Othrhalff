import { Metadata } from 'next';
import { Confessions } from '../../src/views/Confessions';

export const metadata: Metadata = {
  title: 'Anonymous College Confessions & Campus Stories',
  description:
    'Read anonymous college confessions, browse your campus board, or share a missed connection. Choose your college or explore stories from other campuses.',
  alternates: {
    canonical: '/confessions',
  },
  openGraph: {
    title: 'Anonymous College Confessions & Campus Stories',
    description: 'Read anonymous college confessions, browse your campus board, or share a missed connection. Choose your college or explore stories from other campuses.',
    url: 'https://www.othrhalff.in/confessions',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function Page() {
  return <Confessions />;
}
