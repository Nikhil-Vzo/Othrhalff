import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { personalityTypes, calculateCompatibility } from '../../../src/seo/data/personalityTypes';
import { compatibilitySlug } from '../../../src/seo/compatibility';
import { CompatibilityView } from '../../../src/seo/views/CompatibilityView';

export const dynamicParams = false;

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
  const canonicalUrl = `https://www.othrhalff.in/compatibility/${compatibilitySlug(typeA.code, typeB.code)}`;
  const title = `${typeA.code} and ${typeB.code} Compatibility (${score}% ${chemistryTier})`;
  const description = `How do ${typeA.code} and ${typeB.code} get along in college? Compare communication styles, try a conversation starter and find something to do together on campus.`;

  return {
    title,
    description,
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
  const codes = personalityTypes.map(type => type.code).sort();
  return codes.flatMap((first, i) =>
    codes.slice(i).map(second => ({ slug: compatibilitySlug(first, second) }))
  );
}

export default function Page({ params }: Props) {
  const pair = parsePairFromSlug(params.slug);
  if (!pair) {
    notFound();
  }

  const canonicalUrl = `https://www.othrhalff.in/compatibility/${compatibilitySlug(pair.typeA.code, pair.typeB.code)}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: `${pair.typeA.code} and ${pair.typeB.code} Personality Compatibility Report`,
        description: pair.summary,
        author: {
          '@type': 'Organization',
          name: 'OthrHalff',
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
