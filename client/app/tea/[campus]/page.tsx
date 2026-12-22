import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { campusList } from '../../../src/seo/data/campuses';
import { getCampusEditorialCopy } from '../../../src/seo/data/campusCopy';
import CampusTeaClient from './CampusTeaClient';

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
      description: 'The requested campus confession tea hub could not be found.',
    };
  }

  const city = campus.location.split(',')[0].trim();
  const hasDuplicateShortName = campusList.some(
    (c) => c.slug !== campus.slug && c.shortName.toLowerCase() === campus.shortName.toLowerCase()
  );
  const label = hasDuplicateShortName
    ? campus.name.replace(/\s*\([^)]+\)$/, '').trim()
    : campus.shortName;
  const title = `${label} Confessions & Campus Tea`;
  const description = `Read anonymous ${campus.name} confessions and campus tea from ${city}. Browse posts, safety rules, FAQs, and campus hub links on Othrhalff.`;

  return {
    title,
    description,
    keywords: [
      `${campus.name} confessions`,
      `${campus.shortName} confession page`,
      `${campus.name} campus tea`,
      `${campus.shortName} anonymous confessions`,
      `${campus.name} student community`,
      `${city} college confessions`,
      'anonymous college confessions',
      'campus tea board',
    ],
    alternates: {
      canonical: `https://www.othrhalff.in/tea/${campus.slug}`,
    },
    openGraph: {
      title: `${title} | Othrhalff`,
      description,
      url: `https://www.othrhalff.in/tea/${campus.slug}`,
      type: 'website',
      images: [
        {
          url: `https://www.othrhalff.in/api/og?title=${encodeURIComponent(`${label} Campus Confessions`)}&subtitle=${encodeURIComponent(`Anonymous campus tea & discussions for ${campus.name}`)}&type=tea`,
          width: 1200,
          height: 630,
          alt: `${campus.name} Campus Tea`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Othrhalff`,
      description,
      images: [`https://www.othrhalff.in/api/og?title=${encodeURIComponent(`${label} Campus Confessions`)}&subtitle=${encodeURIComponent(`Anonymous campus tea & discussions for ${campus.name}`)}&type=tea`],
    },
  };
}

export async function generateStaticParams() {
  return campusList.map((campus) => ({ campus: campus.slug }));
}

export default function Page({ params }: Props) {
  const campus = getCampusBySlug(params.campus);
  if (!campus) {
    notFound();
  }

  const copy = getCampusEditorialCopy(campus);
  const siblingCampuses = campusList
    .filter((c) => c.country === campus.country && c.slug !== campus.slug)
    .slice(0, 8)
    .map(({ slug, shortName, location }) => ({ slug, shortName, location }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `${campus.name} Anonymous Campus Confessions & Tea`,
        description: copy.teaIntro,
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
      {
        '@type': 'FAQPage',
        mainEntity: copy.teaFaqs.map((faq) => ({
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
      <CampusTeaClient
        campusSlug={campus.slug}
        editorial={{
          teaIntro: copy.teaIntro,
          teaGuidelines: copy.teaGuidelines,
          teaFaqs: copy.teaFaqs,
          relatedGuides: copy.relatedGuides,
          siblingCampuses,
        }}
      />
    </>
  );
}
