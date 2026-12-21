import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Ghost,
  MessageSquarePlus,
  ShieldCheck,
} from 'lucide-react';
import { campusList, type CampusData } from '../../src/seo/data/campuses';
import { TeaDirectoryClient } from '../../src/seo/views/TeaDirectoryClient';
import { Footer } from '../../src/components/Footer';

const COUNTRY_ORDER: CampusData['country'][] = [
  'India',
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'Pakistan',
  'Bangladesh',
  'Sri Lanka',
  'Nepal',
  'UAE',
];

const FEATURED_BOARDS = [
  'nit-raipur',
  'amity-raipur',
  'iit-bhilai',
  'iiit-naya-raipur',
  'delhi-university',
  'iit-bombay',
];

export const metadata: Metadata = {
  title: `Campus Confession Boards – ${campusList.length} University Tea Hubs`,
  description: `Browse anonymous campus confession boards across ${campusList.length} universities worldwide. Read campus tea, hostel stories, and local discussions or post without revealing your identity on Othrhalff.`,
  keywords: [
    'campus confession boards',
    'anonymous college confessions',
    'campus tea India',
    'university confession pages',
    'college secrets app',
  ],
  alternates: {
    canonical: 'https://www.othrhalff.in/tea',
  },
  openGraph: {
    title: `Campus Confession Boards – ${campusList.length} University Tea Hubs`,
    description: `Find your university confession board on Othrhalff. Anonymous posting without revealing your identity across ${campusList.length} campuses worldwide.`,
    url: 'https://www.othrhalff.in/tea',
    type: 'website',
    images: [
      {
        url: 'https://www.othrhalff.in/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Othrhalff Campus Confession Boards',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Campus Confession Boards – ${campusList.length} University Tea Hubs`,
    description: `Anonymous campus confession boards across ${campusList.length} universities on Othrhalff.`,
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function TeaDirectoryPage() {
  const countries = COUNTRY_ORDER.map((country) => ({
    country,
    count: campusList.filter((c) => c.country === country).length,
  })).filter((g) => g.count > 0);

  const featured = FEATURED_BOARDS.map((slug) =>
    campusList.find((c) => c.slug === slug)
  ).filter((c): c is CampusData => Boolean(c));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Othrhalff Campus Confession Boards',
        description: `Directory of ${campusList.length} anonymous university confession boards across ${countries.length} countries on Othrhalff.`,
        url: 'https://www.othrhalff.in/tea',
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
            name: 'Campus Tea',
            item: 'https://www.othrhalff.in/tea',
          },
        ],
      },
      {
        '@type': 'ItemList',
        name: 'University Confession Boards on Othrhalff',
        numberOfItems: campusList.length,
        itemListElement: campusList.map((campus, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: `${campus.name} Anonymous Confessions`,
          url: `https://www.othrhalff.in/tea/${campus.slug}`,
        })),
      },
    ],
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0c0c10] font-sans text-[#faf9fc] selection:bg-[#ffbbd7] selection:text-[#151017]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <style
        dangerouslySetInnerHTML={{
          __html: `.font-geist { font-family: Geist, Inter, system-ui, sans-serif; } .tea-serif { font-family: Georgia, serif; font-style: italic; font-weight: 400; }`,
        }}
      />

      {/* Soft organic ambient light pools */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -right-28 -top-24 h-[34rem] w-[38rem] rounded-full blur-[150px]"
          style={{ background: 'rgba(244, 93, 155, 0.11)' }}
        />
        <div
          className="absolute -left-32 top-44 h-[30rem] w-[32rem] rounded-full blur-[160px]"
          style={{ background: 'rgba(124, 58, 237, 0.08)' }}
        />
      </div>

      {/* Minimal Sticky Header */}
      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#0c0c10]/75 backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="group flex shrink-0 items-center gap-2">
            <Ghost className="h-5 w-5 text-[#ff94bc] transition-transform duration-300 group-hover:scale-105" />
            <span className="font-geist text-[15px] font-bold tracking-tight text-white">
              Othr<span className="text-zinc-400">Halff</span>
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-[13px] font-medium text-zinc-400 md:flex"
          >
            <Link href="/campus" className="transition-colors hover:text-white">
              Campuses
            </Link>
            <Link href="/tea" className="text-white">
              Campus Tea
            </Link>
            <Link href="/vibe" className="transition-colors hover:text-white">
              Personality quiz
            </Link>
            <Link href="/vs" className="transition-colors hover:text-white">
              Compare
            </Link>
            <Link href="/blog" className="transition-colors hover:text-white">
              Blog
            </Link>
          </nav>

          <Link
            href="/confessions"
            className="inline-flex shrink-0 items-center rounded-full bg-[#fff2f7] px-4 py-2 text-xs font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
          >
            Post tea
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pt-14 pb-24 sm:px-8 sm:pt-20">
        {/* Editorial Hero */}
        <section className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1 text-[11px] font-medium text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff94bc]" aria-hidden="true" />
            {campusList.length} confession boards · {countries.length} countries
          </p>

          <h1 className="font-geist mt-5 text-[clamp(42px,6vw,74px)] font-semibold leading-[1.02] tracking-[-0.055em] text-white">
            Honest campus{' '}
            <span className="tea-serif text-[#ffbbd7]">tea &amp; thoughts.</span>
          </h1>

          <p className="mt-5 max-w-xl text-[16px] leading-[1.7] text-[#c3bfc9] sm:text-[17px]">
            Pick your university board to read campus stories, exam vents, and local discussions —
            posted without revealing your public profile name.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/confessions"
              className="inline-flex items-center gap-2 rounded-full bg-[#fff2f7] px-6 py-3 text-sm font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
            >
              <MessageSquarePlus size={15} aria-hidden="true" />
              <span>Open global confessions</span>
            </Link>
            <Link
              href="/campus"
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-5 py-3 text-sm font-medium text-zinc-200 transition-colors hover:border-white/[0.24] hover:text-white"
            >
              <span>Browse campus hubs</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-7 inline-flex items-start gap-2.5 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3 text-xs leading-relaxed text-zinc-400">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#ff94bc]" aria-hidden="true" />
            <span>
              Anonymous posts hide your display identity on the feed. Community guidelines and
              reporting tools help keep boards respectful and safe from doxxing.
            </span>
          </div>
        </section>

        {/* Featured Boards Strip */}
        <section className="mt-14 border-t border-white/[0.08] pt-8">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-zinc-400">
              Featured boards
            </h2>
            <Link
              href="/guidelines"
              className="text-xs font-medium text-[#ffbbd7] transition-colors hover:text-white"
            >
              Community guidelines
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {featured.map((campus) => (
              <Link
                key={campus.slug}
                href={`/tea/${campus.slug}`}
                className="group rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3.5 transition-all hover:border-[#ff94bc]/45 hover:bg-white/[0.06]"
              >
                <span className="block text-sm font-semibold text-white group-hover:text-[#ffbbd7]">
                  {campus.shortName}
                </span>
                <span className="mt-1 block truncate text-[11px] text-zinc-500">
                  {campus.location.split(',')[0]}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Interactive Directory */}
        <section className="mt-14 border-t border-white/[0.08] pt-12">
          <TeaDirectoryClient campuses={campusList} countries={countries} />
        </section>

        {/* Bottom CTA */}
        <section className="mt-20 rounded-3xl border border-white/[0.09] bg-gradient-to-br from-white/[0.045] to-white/[0.015] p-8 text-center sm:p-12">
          <h2 className="font-geist text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
            See what every campus is talking about
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-zinc-400">
            Read recent anonymous threads across universities, react, or share your own thought
            without showing your profile name.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/confessions"
              className="inline-flex items-center gap-2 rounded-full bg-[#fff2f7] px-6 py-3 text-sm font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
            >
              <MessageSquarePlus size={15} aria-hidden="true" />
              <span>Post on global confessions</span>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
