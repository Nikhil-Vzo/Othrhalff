import type { Metadata } from 'next';
import { campusList } from '../../../../src/seo/data/campuses';
import TeaPageClient from './client';

export const revalidate = 300;

interface Props {
  params: { campus: string; id: string };
}

interface ConfessionMetaRow {
  id: string;
  text: string | null;
  university: string | null;
  type: string | null;
}

function truncateText(text: string, maxLength: number): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 3).trimEnd()}...`;
}

async function fetchConfessionForMetadata(id: string): Promise<ConfessionMetaRow | null> {
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const supabaseKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
  if (!supabaseUrl || !supabaseKey || !id) {
    return null;
  }

  try {
    const queryUrl = `${supabaseUrl}/rest/v1/confessions?select=id,text,university,type&id=eq.${encodeURIComponent(id)}&limit=1`;
    const response = await fetch(queryUrl, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok) {
      return null;
    }

    const rows = (await response.json()) as ConfessionMetaRow[];
    if (!Array.isArray(rows) || rows.length === 0) {
      return null;
    }

    return rows[0];
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const campus = campusList.find(c => c.slug.toLowerCase() === params.campus.toLowerCase());
  const campusName =
    campus?.name ||
    params.campus.replace(/-/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
  const campusShortName = campus?.shortName || campusName;

  const confession = await fetchConfessionForMetadata(params.id);
  const url = `https://www.othrhalff.in/tea/${params.campus}/${params.id}`;

  if (!confession) {
    const title = `Anonymous Confession at ${campusShortName}`;
    const description = `Read anonymous student confessions from ${campusName} on Othrhalff. This post could not be found or is no longer available.`;

    return {
      title,
      description,
      robots: {
        index: false,
        follow: true,
      },
      alternates: {
        canonical: url,
      },
      openGraph: {
        title,
        description,
        url,
        type: 'article',
        images: [{ url: 'https://www.othrhalff.in/og-image.webp', width: 1200, height: 630 }],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: ['https://www.othrhalff.in/og-image.webp'],
      },
    };
  }

  const rawText = (confession.text || '').trim();
  const title = rawText
    ? `${campusShortName} Confession: ${truncateText(rawText, 55)}`
    : `Anonymous Confession at ${campusName}`;
  const description = rawText
    ? truncateText(rawText, 155)
    : `An anonymous campus confession shared by a student at ${campusName}. View it on Othrhalff.`;

  return {
    title,
    description,
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      images: [{ url: 'https://www.othrhalff.in/og-image.webp', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['https://www.othrhalff.in/og-image.webp'],
    },
  };
}

export default function Page({ params }: Props) {
  return <TeaPageClient campusSlug={params.campus} confessionId={params.id} />;
}
