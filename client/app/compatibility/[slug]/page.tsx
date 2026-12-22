import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { personalityTypes, calculateCompatibility } from '../../../src/seo/data/personalityTypes';
import { CompatibilityView } from '../../../src/seo/views/CompatibilityView';

interface Props {
  params: { slug: string };
}

function parsePairFromSlug(slug: string) {
  const parts = (slug || '').toLowerCase().split('-and-');
  if (parts.length !== 2) return null;
  const [codeA, codeB] = parts;
  const typeA = personalityTypes.find(t => t.code.toLowerCase() === codeA);
  const typeB = personalityTypes.find(t => t.code.toLowerCase() === codeB);
  if (!typeA || !typeB) return null;
  return calculateCompatibility(typeA.code, typeB.code);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pair = parsePairFromSlug(params.slug);
  if (!pair) {
    return {
      title: 'Compatibility Not Found',
      description: 'The requested personality compatibility pairing could not be found.',
    };
  }

  const { typeA, typeB, score, chemistryTier } = pair;
  const codeA = typeA.code.toLowerCase();
  const codeB = typeB.code.toLowerCase();
  const isCanonical = codeA <= codeB;
  const canonicalSlug = isCanonical ? `${codeA}-and-${codeB}` : `${codeB}-and-${codeA}`;
  const canonicalUrl = `https://www.othrhalff.in/compatibility/${canonicalSlug}`;
  const title = `${typeA.code} and ${typeB.code} Compatibility (${score}% ${chemistryTier})`;
  const description = `Informal archetype compatibility guide for ${typeA.name} (${typeA.code}) and ${typeB.name} (${typeB.code}). Interaction dynamics, communication prompts, and campus connection ideas.`;

  return {
    title,
    description,
    robots: {
      index: isCanonical,
      follow: true,
    },
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: 'article',
      images: [
        {
          url: `https://www.othrhalff.in/api/og?title=${encodeURIComponent(`${typeA.code} + ${typeB.code}`)}&subtitle=${encodeURIComponent(`${score}% ${chemistryTier}`)}&category=COMPATIBILITY&type=campus`,
          width: 1200,
          height: 630,
          alt: `${typeA.code} and ${typeB.code} Compatibility`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`https://www.othrhalff.in/api/og?title=${encodeURIComponent(`${typeA.code} + ${typeB.code}`)}&subtitle=${encodeURIComponent(`${score}% ${chemistryTier}`)}&category=COMPATIBILITY&type=campus`],
    },
  };
}

export async function generateStaticParams() {
  const params: { slug: string }[] = [];
  for (const t1 of personalityTypes) {
    for (const t2 of personalityTypes) {
      params.push({ slug: `${t1.code.toLowerCase()}-and-${t2.code.toLowerCase()}` });
    }
  }
  return params;
}

export default function Page({ params }: Props) {
  const pair = parsePairFromSlug(params.slug);
  if (!pair) {
    notFound();
  }

  const codeA = pair.typeA.code.toLowerCase();
  const codeB = pair.typeB.code.toLowerCase();
  const canonicalSlug = codeA <= codeB ? `${codeA}-and-${codeB}` : `${codeB}-and-${codeA}`;
  const canonicalUrl = `https://www.othrhalff.in/compatibility/${canonicalSlug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: `${pair.typeA.code} and ${pair.typeB.code} Personality Compatibility Report`,
        description: pair.summary,
        author: {
          '@type': 'Organization',
          name: 'Othrhalff Research',
          url: 'https://www.othrhalff.in',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Othrhalff',
          logo: {
            '@type': 'ImageObject',
            url: 'https://www.othrhalff.in/icons/icon-512x512.png',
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
            name: 'Compatibility',
            item: 'https://www.othrhalff.in/compatibility',
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: `${pair.typeA.code} + ${pair.typeB.code}`,
            item: canonicalUrl,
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
      <CompatibilityView pair={pair} />
    </>
  );
}
