import { Metadata } from 'next';
import { Confessions } from '../../src/views/Confessions';
import { campusList } from '../../src/seo/data/campuses';

const title = 'Anonymous College Confessions';
const description = `Read anonymous student posts across ${campusList.length} campus boards, find your college or share a thought without displaying your profile name or photo.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/confessions',
  },
  openGraph: {
    title: 'Anonymous College Confessions | OthrHalff',
    description,
    url: 'https://www.othrhalff.in/confessions',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.webp'] },
};

export default function Page() {
  return <Confessions />;
}
