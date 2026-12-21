import { Metadata } from 'next';
import { Landing } from '../src/views/Landing';

export const metadata: Metadata = {
  title: 'Anonymous College Confessions, Study Partners & Campus Community',
  description: 'The campus connection and anonymous confession platform for college and university students. Discover study partners, real friendships, campus tea boards, and personality guides.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Anonymous College Confessions, Study Partners & Campus Community | OthrHalff',
    description: 'Discover study partners, real friendships, anonymous confessions, and campus hubs built for university students.',
    images: ['/og-image.webp'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Anonymous College Confessions, Study Partners & Campus Community | OthrHalff',
    description: 'Discover study partners, real friendships, anonymous confessions, and campus hubs built for university students.',
    images: ['/og-image.webp'],
  },
};

export default function Page() {
  return <Landing />;
}
