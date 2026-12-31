import type { Metadata } from 'next';
import { Landing } from '../src/views/Landing';
import { campusList } from '../src/seo/data/campuses';

const campuses = campusList.map(({ name, shortName, location, country, slug }) =>
  ({ name, shortName, location, country, slug }));

const title = 'OthrHalff – College Friends & Anonymous Confessions';
const description = 'Meet people at your college, find a study partner, or read anonymous campus confessions. Take the free personality quiz to discover your campus archetype.';
const images = ['/og-image.webp'];

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/' },
  openGraph: { title, description, images, url: '/', type: 'website', siteName: 'OthrHalff' },
  twitter: { card: 'summary_large_image', title, description, images },
};

const appSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  '@id': 'https://www.othrhalff.in/#app',
  name: 'OthrHalff',
  url: 'https://www.othrhalff.in',
  applicationCategory: 'SocialNetworkingApplication',
  operatingSystem: 'Any',
  isAccessibleForFree: true,
  image: 'https://www.othrhalff.in/landing/halves.webp',
  description,
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'INR',
  },
  author: { '@id': 'https://www.othrhalff.in/#organization' },
  inLanguage: 'en-IN',
  audience: {
    '@type': 'Audience',
    audienceType: 'College Students',
  },
};

const orgSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': 'https://www.othrhalff.in/#organization',
  name: 'OthrHalff',
  url: 'https://www.othrhalff.in',
  logo: 'https://www.othrhalff.in/favicon.png',
  description:
    'Campus-focused student community platform connecting university students for study partnerships, genuine friendships, anonymous confessions, and real campus life.',
  founder: {
    '@type': 'Person',
    name: 'Nikhil Yadav',
  },
  sameAs: [
    'https://www.instagram.com/othrhalff/',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'Customer Support',
    url: 'https://www.othrhalff.in/contact',
  },
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': 'https://www.othrhalff.in/#website',
  publisher: { '@id': 'https://www.othrhalff.in/#organization' },
  mainEntity: { '@id': 'https://www.othrhalff.in/#app' },
  url: 'https://www.othrhalff.in',
  name: 'OthrHalff',
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([appSchema, orgSchema, websiteSchema]) }} />
      <Landing campuses={campuses} />
    </>
  );
}
