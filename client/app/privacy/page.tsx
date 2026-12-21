import { Metadata } from 'next';
import { Privacy } from '../../src/views/StaticPages';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How OthrHalff handles your data, Google or email magic-link sign-in, and what stays hidden from other users. We never sell your data.',
  alternates: {
    canonical: '/privacy',
  },
  openGraph: {
    title: 'Privacy Policy',
    description: 'How OthrHalff handles your data, Google or email magic-link sign-in, and what stays hidden from other users. We never sell your data.',
    url: 'https://www.othrhalff.in/privacy',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function Page() {
  return <Privacy />;
}
