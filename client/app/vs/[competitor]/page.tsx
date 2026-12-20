import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { competitorList } from '../../../src/seo/data/competitors';
import { VsCompetitor } from '../../../src/seo/views/VsCompetitor';
import { VsOmegle } from '../../../src/seo/views/VsOmegle';

export const dynamicParams = false;

interface Props {
  params: { competitor: string };
}

function getCompetitorBySlug(slug: string) {
  const normalized = (slug || '').toLowerCase().trim();
  return competitorList.find(c => c.slug.toLowerCase() === normalized);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const comp = getCompetitorBySlug(params.competitor);
  if (!comp) {
    return {
      title: 'Comparison Not Found',
      description: 'The requested comparison page could not be found.',
    };
  }

  const cleanTitle = comp.title.replace(/\s*\|\s*Othrhalff[^|]*$/i, '').trim();

  return {
    title: { absolute: cleanTitle },
    description: comp.summary,
    alternates: {
      canonical: `https://www.othrhalff.in/vs/${comp.slug}`,
    },
    openGraph: {
      title: cleanTitle,
      description: comp.summary,
      url: `https://www.othrhalff.in/vs/${comp.slug}`,
      type: 'website',
      images: [{ url: 'https://www.othrhalff.in/blog/covers/' + comp.slug + '.png', width: 1200, height: 630, alt: cleanTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: cleanTitle,
      description: comp.summary,
      images: ['https://www.othrhalff.in/blog/covers/' + comp.slug + '.png'],
    },
  };
}

export async function generateStaticParams() {
  return competitorList.map(comp => ({ competitor: comp.slug }));
}

export default function Page({ params }: Props) {
  const comp = getCompetitorBySlug(params.competitor);
  if (!comp) {
    notFound();
  }

  const compWithFaqs = comp as typeof comp & {
    faqs?: { question: string; answer: string }[];
  };

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebPage',
      inLanguage: 'en',
      primaryImageOfPage: 'https://www.othrhalff.in/blog/covers/' + comp.slug + '.png',
      publisher: { '@type': 'Organization', name: 'OthrHalff', url: 'https://www.othrhalff.in/' },
      name: comp.title,
      description: comp.summary,
      url: `https://www.othrhalff.in/vs/${comp.slug}`,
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
          name: 'Comparisons',
          item: 'https://www.othrhalff.in/vs',
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: `Othrhalff vs ${comp.name}`,
          item: `https://www.othrhalff.in/vs/${comp.slug}`,
        },
      ],
    },
  ];

  if (Array.isArray(compWithFaqs.faqs) && compWithFaqs.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: compWithFaqs.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': graph,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* SEO-03: /vs/omegle is the single canonical Omegle page. The old
          bespoke /vs-omegle page had richer content (a "why Omegle failed"
          section and a 7-row table vs 5 here), so the canonical URL renders
          that view instead of the generic one — no content is lost in the
          merge. The old page's extra SoftwareApplication JSON-LD (including
          an unverified 4.8/1240 aggregate rating) is deliberately NOT carried
          over; that claim belongs to SEO-08's copy-truth pass. */}
      {comp.slug === 'omegle' ? <VsOmegle /> : <VsCompetitor competitorSlug={comp.slug} />}
    </>
  );
}
