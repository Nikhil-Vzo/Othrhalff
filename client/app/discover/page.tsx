import { Metadata } from 'next';
import { Discover } from '../../src/views/Discover';

export const metadata: Metadata = {
  title: 'Discover Campus Students – Connect, Match, Vibe',
  description:
    'Meet college students from your campus and beyond. Shared study signals, campus radar, and real college connections on Othrhalff.',
  robots: {
    index: false,
    follow: true,
  },
  alternates: {
    canonical: '/discover',
  },
  openGraph: {
    title: 'Discover Campus Students',
    description: 'Meet college students from your campus and beyond. Shared study signals, campus radar, and real college connections.',
    url: 'https://www.othrhalff.in/discover',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function Page() {
  return <Discover />;
}
