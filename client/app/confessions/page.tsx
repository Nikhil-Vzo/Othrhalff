import { Metadata } from 'next';
import { Confessions } from '../../src/views/Confessions';

export const metadata: Metadata = {
  title: 'Anonymous College Confessions',
  description:
    'Read anonymous college confessions, browse your campus board, or share a thought without showing your public profile name or avatar.',
  alternates: {
    canonical: '/confessions',
  },
  openGraph: {
    title: 'Anonymous College Confessions | OthrHalff',
    description:
      'Read anonymous college confessions, browse 120 campus tea boards, or share a thought without showing your public profile name.',
    url: 'https://www.othrhalff.in/confessions',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function Page() {
  return <Confessions />;
}
