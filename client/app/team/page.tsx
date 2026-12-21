import { Metadata } from 'next';
import { Developers } from '../../src/views/Developers';

export const metadata: Metadata = {
  title: 'The Core Team',
  description: 'Meet the student team building OthrHalff — campus community, design, engineering, and operations.',
  alternates: {
    canonical: 'https://www.othrhalff.in/team',
  },
  openGraph: {
    title: 'The Core Team',
    description: 'Meet the student team building OthrHalff — campus community, design, engineering, and operations.',
    url: 'https://www.othrhalff.in/team',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function Page() {
  return <Developers />;
}
