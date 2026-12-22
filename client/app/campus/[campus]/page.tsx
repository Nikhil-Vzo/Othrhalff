import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { campusList } from '../../../src/seo/data/campuses';
import { getCampusEditorialCopy } from '../../../src/seo/data/campusCopy';
import CampusPageClient from './client';

interface Props {
  params: { campus: string };
}

function getCampusBySlug(slug: string) {
  const normalized = (slug || '').toLowerCase().trim();
  return campusList.find((c) => c.slug.toLowerCase() === normalized);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const campus = getCampusBySlug(params.campus);
  if (!campus) {
    return {
      title: 'Campus Not Found',
      description: 'The requested campus community could not be found.',
    };
  }

  const copy = getCampusEditorialCopy(campus);
  const url = `https://www.othrhalff.in/campus/${campus.slug}`;
  const ogSubtitle = copy.tagline;
  const ogImageUrl = `https://www.othrhalff.in/api/og?title=${encodeURIComponent(
    campus.shortName
  )}&subtitle=${encodeURIComponent(ogSubtitle)}&category=${encodeURIComponent(
    copy.eyebrow.toUpperCase()
  )}&type=campus`;

  return {
    title: copy.seoTitle,
    description: copy.seoDescription,
    keywords: copy.keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: copy.seoTitle,
      description: copy.seoDescription,
      url,
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${campus.name} Community & Confessions`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: copy.seoTitle,
      description: copy.seoDescription,
      images: [ogImageUrl],
    },
  };
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return campusList.map((campus) => ({ campus: campus.slug }));
}

export default function Page({ params }: Props) {
  const campus = getCampusBySlug(params.campus);
  if (!campus) {
    notFound();
  }

  const copy = getCampusEditorialCopy(campus);
  const url = `https://www.othrhalff.in/campus/${campus.slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: copy.seoTitle,
        description: copy.seoDescription,
        url,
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
            name: 'Campuses',
            item: 'https://www.othrhalff.in/campus',
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: campus.shortName,
            item: url,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: copy.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CampusPageClient campusSlug={campus.slug} />
    </>
  );
}
