import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Ghost, MessageCircle } from 'lucide-react';
import { campusList, type CampusData } from '../../src/seo/data/campuses';
import { getCampusEditorialCopy } from '../../src/seo/data/campusCopy';
import { CampusDirectoryClient } from '../../src/seo/views/CampusDirectoryClient';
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

const FEATURED_SLUGS = [
  'nit-raipur',
  'amity-raipur',
  'iit-bhilai',
  'iiit-naya-raipur',
  'delhi-university',
  'iit-bombay',
];

export const metadata: Metadata = {
  title: `Campus Directory – ${campusList.length} University Communities`,
  description: `Browse ${campusList.length} university communities across 10 countries. Find study partners, campus friends, and anonymous confession boards tailored to your college on Othrhalff.`,
  keywords: [
    'college campus communities',
    'university social network directory',
    'Indian college confession boards',
    'find study partners college',
    'campus friends app India',
    'anonymous campus tea',
  ],
  alternates: {
    canonical: 'https://www.othrhalff.in/campus',
  },
  openGraph: {
    title: `Campus Directory – ${campusList.length} University Communities`,
    description: `Explore ${campusList.length} university hubs with tailored guides, study circles, and anonymous confession boards.`,
    url: 'https://www.othrhalff.in/campus',
    type: 'website',
    images: [
      {
        url: 'https://www.othrhalff.in/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Othrhalff Global Campus Directory',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Campus Directory – ${campusList.length} University Communities`,
    description: `Explore ${campusList.length} university communities and confession boards on Othrhalff.`,
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function CampusDirectoryPage() {
  const countries = COUNTRY_ORDER.map((country) => ({
    country,
    count: campusList.filter((c) => c.country === country).length,
  })).filter((g) => g.count > 0);

  const items = campusList.map((campus) => ({
    campus,
    tagline: getCampusEditorialCopy(campus).tagline,
  }));

  const featured = FEATURED_SLUGS.map((slug) =>
    campusList.find((c) => c.slug === slug)
  ).filter((c): c is CampusData => Boolean(c));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Othrhalff Global Campus Directory',
        description: `Directory of ${campusList.length} university campus hubs across ${countries.length} countries on Othrhalff.`,
        url: 'https://www.othrhalff.in/campus',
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
        ],
      },
      {
        '@type': 'ItemList',
        name: 'Universities on Othrhalff',
        numberOfItems: campusList.length,
        itemListElement: campusList.map((campus, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: campus.name,
          url: `https://www.othrhalff.in/campus/${campus.slug}`,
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
          __html: `.font-geist { font-family: Geist, Inter, system-ui, sans-serif; } .campus-serif { font-family: Georgia, serif; font-style: italic; font-weight: 400; }`,
        }}
      />

      {/* Soft organic ambient light pools */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -left-32 -top-24 h-[34rem] w-[38rem] rounded-full blur-[150px]"
          style={{ background: 'rgba(244, 93, 155, 0.11)' }}
        />
        <div
          className="absolute -right-28 top-40 h-[30rem] w-[32rem] rounded-full blur-[160px]"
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
            <Link href="/campus" className="text-white">
              Campuses
            </Link>
            <Link href="/tea" className="transition-colors hover:text-white">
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
            href="/login"
            className="inline-flex shrink-0 items-center rounded-full bg-[#fff2f7] px-4 py-2 text-xs font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
          >
            Join free
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pt-14 pb-24 sm:px-8 sm:pt-20">
        {/* Editorial Hero */}
        <section className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1 text-[11px] font-medium text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff94bc]" aria-hidden="true" />
            {campusList.length} universities · {countries.length} countries
          </p>

          <h1 className="font-geist mt-5 text-[clamp(42px,6vw,74px)] font-semibold leading-[1.02] tracking-[-0.055em] text-white">
            Find your{' '}
            <span className="campus-serif text-[#ffbbd7]">campus circle.</span>
          </h1>

          <p className="mt-5 max-w-xl text-[16px] leading-[1.7] text-[#c3bfc9] sm:text-[17px]">
            Dedicated hubs for study partners, real friendships, and candid anonymous confession
            boards — organized by university so the jokes and conversations actually hit home.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-[#fff2f7] px-6 py-3 text-sm font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
            >
              <span>Join your campus</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link
              href="/tea"
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-5 py-3 text-sm font-medium text-zinc-200 transition-colors hover:border-white/[0.24] hover:text-white"
            >
              <MessageCircle size={15} aria-hidden="true" />
              <span>Browse confession boards</span>
            </Link>
          </div>
        </section>

        {/* Featured Spotlight Strip */}
        <section className="mt-14 border-t border-white/[0.08] pt-8">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-zinc-400">
              Featured hubs
            </h2>
            <Link
              href="/blog/chhattisgarh-college-guide-nit-raipur-amity-iit-bhilai"
              className="text-xs font-medium text-[#ffbbd7] transition-colors hover:text-white"
            >
              Read Chhattisgarh campus guide
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {featured.map((campus) => (
              <Link
                key={campus.slug}
                href={`/campus/${campus.slug}`}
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
          <CampusDirectoryClient items={items} countries={countries} />
        </section>

        {/* Bottom CTA */}
        <section className="mt-20 rounded-3xl border border-white/[0.09] bg-gradient-to-br from-white/[0.045] to-white/[0.015] p-8 text-center sm:p-12">
          <h2 className="font-geist text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
            Don&apos;t see your college yet?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-zinc-400">
            Jump into the global confessions feed right away with Google or Magic Link sign-in, or
            send us your university name and we&apos;ll spin up its hub.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/confessions"
              className="inline-flex items-center gap-2 rounded-full bg-[#fff2f7] px-6 py-3 text-sm font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
            >
              <span>Open global confessions</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.04] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/[0.09]"
            >
              Request your campus
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
