import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { campusList } from '../../../src/seo/data/campuses';
import CampusTeaClient from './CampusTeaClient';

interface Props {
  params: { campus: string };
}

function getCampusBySlug(slug: string) {
  const normalized = (slug || '').toLowerCase().trim();
  return campusList.find(c => c.slug.toLowerCase() === normalized);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const campus = getCampusBySlug(params.campus);
  if (!campus) {
    return {
      title: 'Campus Not Found',
      description: 'The requested campus confession tea hub could not be found.',
    };
  }

  const title = `${campus.name} Anonymous Campus Confessions & Tea`;
  const description = `Explore the anonymous confession board for ${campus.name} in ${campus.location}. Share a campus story, ask a question, or post a missed connection.`;

  return {
    title,
    description,
    keywords: [
      `${campus.name} confessions`,
      `${campus.shortName} confession page`,
      `${campus.name} campus tea`,
      `${campus.shortName} anonymous confessions`,
      `${campus.name} student community`,
      `${campus.shortName} college connections`,
      'anonymous college confessions',
      'campus tea board',
      'university campus connect',
    ],
    alternates: {
      canonical: `https://www.othrhalff.in/tea/${campus.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `https://www.othrhalff.in/tea/${campus.slug}`,
      type: 'website',
      images: [
        {
          url: `https://www.othrhalff.in/api/og?title=${encodeURIComponent(`${campus.shortName} Campus Confessions`)}&subtitle=${encodeURIComponent(`Unfiltered student tea & secrets from ${campus.name}`)}&type=tea`,
          width: 1200,
          height: 630,
          alt: `${campus.name} Campus Tea`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${campus.name} Campus Tea & Confessions`,
      description,
      images: [`https://www.othrhalff.in/api/og?title=${encodeURIComponent(`${campus.shortName} Campus Confessions`)}&subtitle=${encodeURIComponent(`Unfiltered student tea & secrets from ${campus.name}`)}&type=tea`],
    },
  };
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return campusList.map(campus => ({ campus: campus.slug }));
}

export default function Page({ params }: Props) {
  const campus = getCampusBySlug(params.campus);
  if (!campus) {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `${campus.name} Anonymous Campus Confessions & Tea`,
        description: `Unfiltered anonymous confessions, student discussions, and campus tea for ${campus.name}.`,
        url: `https://www.othrhalff.in/tea/${campus.slug}`,
        about: {
          '@type': 'CollegeOrUniversity',
          name: campus.name,
          alternateName: campus.shortName,
          address: {
            '@type': 'PostalAddress',
            addressLocality: campus.location,
            addressCountry: campus.country,
          },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://www.othrhalff.in',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Campus Confessions',
            item: 'https://www.othrhalff.in/tea',
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: `${campus.shortName} Tea`,
            item: `https://www.othrhalff.in/tea/${campus.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CampusTeaClient campusSlug={campus.slug} />
    </>
  );
}
