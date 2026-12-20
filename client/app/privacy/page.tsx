import { Metadata } from 'next';
import { Privacy } from '../../src/views/StaticPages';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How OthrHalff handles your data. We verify student status but keep you anonymous. We never sell your data.',
  alternates: {
    canonical: '/privacy',
  },
  openGraph: {
    title: 'Privacy Policy',
    description: 'How OthrHalff handles your data. We verify student status but keep you anonymous. We never sell your data.',
    url: 'https://www.othrhalff.in/privacy',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function Page() {
  return <Privacy />;
}
