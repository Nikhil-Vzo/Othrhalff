import { Metadata } from 'next';
import { Landing } from '../src/views/Landing';

export const metadata: Metadata = {
  title: 'OthrHalff - Where anonymous meets destiny.',
  description: 'The anonymous campus connection and social network built for university students. Discover real friendships, study buddies, and connections without superficial swiping.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'OthrHalff - Where anonymous meets destiny',
    description: 'The anonymous campus connection network built for university students.',
    images: ['/og-image.webp'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OthrHalff - Where anonymous meets destiny',
    description: 'The anonymous campus connection network built for university students.',
    images: ['/og-image.webp'],
  },
};

export default function Page() {
  return <Landing />;
}
