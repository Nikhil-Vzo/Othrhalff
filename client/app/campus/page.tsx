import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Compass,
  Globe,
  MapPin,
  MessageCircle,
  Users,
  Zap,
} from 'lucide-react';
import { campusList, type CampusData } from '../../src/seo/data/campuses';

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

function countryAnchor(country: string) {
  return country.toLowerCase().replace(/\s+/g, '-');
}

export const metadata: Metadata = {
  title: 'Global Campus Directory – 95 University Communities',
  description:
    'Explore campus communities across 95 universities in India, the US, UK, Canada, Australia, Pakistan, Bangladesh, Sri Lanka, Nepal, and the UAE. Find peers and anonymous confession boards on Othrhalff.',
  alternates: {
    canonical: 'https://www.othrhalff.in/campus',
  },
  openGraph: {
    title: 'Global Campus Directory – 95 University Communities',
    description:
      'Browse all 95 university campus hubs on Othrhalff. Connect with classmates, join campus discussions, and explore anonymous confession boards.',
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
    title: 'Global Campus Directory – 95 University Communities',
    description:
      'Explore all 95 university campus communities and confession boards on Othrhalff.',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function CampusDirectoryPage() {
  const groupedCampuses = COUNTRY_ORDER.map((country) => ({
    country,
    campuses: campusList.filter((c) => c.country === country),
  })).filter((group) => group.campuses.length > 0);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Othrhalff Global Campus Directory',
        description: `Directory of ${campusList.length} university campus hubs across ${groupedCampuses.length} countries on Othrhalff.`,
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
    <main className="min-h-screen bg-[#07030d] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden px-5 pt-28 pb-16 sm:px-10 lg:px-16">
        <div className="pointer-events-none absolute left-[8%] top-[12%] h-[30rem] w-[30rem] rounded-full bg-[#F45D9B]/20 blur-[140px]" />
        <div className="pointer-events-none absolute bottom-0 right-[10%] h-[24rem] w-[24rem] rounded-full bg-violet-600/15 blur-[120px]" />

        <div className="relative mx-auto max-w-6xl">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-white/40"
          >
            <Link href="/" className="transition-colors hover:text-white/70">
              OTHRHALFF
            </Link>
            <span>/</span>
            <span className="text-[#F45D9B]">CAMPUSES</span>
          </nav>

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#F45D9B]/30 bg-[#F45D9B]/10 px-4 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] text-[#F45D9B]">
            <Globe className="h-3.5 w-3.5" />
            {campusList.length} UNIVERSITIES · {groupedCampuses.length} COUNTRIES
          </div>

          <h1 className="font-geist text-4xl font-black leading-[0.92] tracking-[-0.06em] text-white sm:text-6xl lg:text-7xl">
            Global Campus <span className="text-[#F45D9B]">Directory</span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/65 sm:text-lg">
            Browse every university community on Othrhalff. Jump into your campus hub for peer
            connections, local hangouts, and campus community sign-in with Google or Magic Link,
            or head straight to your anonymous confession board.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-[#F45D9B] px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_32px_rgba(244,93,155,0.4)] transition-all hover:scale-[1.03]"
            >
              <Zap className="h-4 w-4" />
              Join Your Campus
            </Link>
            <Link
              href="/tea"
              className="inline-flex items-center gap-2 rounded-full border border-[#F45D9B]/40 bg-[#F45D9B]/10 px-7 py-3.5 text-sm font-bold text-[#F45D9B] transition-all hover:bg-[#F45D9B]/20"
            >
              <MessageCircle className="h-4 w-4" />
              Browse All Confession Boards
            </Link>
          </div>

          {/* Country Jump Nav */}
          <div className="mt-10 flex flex-wrap gap-2">
            {groupedCampuses.map(({ country, campuses }) => (
              <a
                key={country}
                href={`#${countryAnchor(country)}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white/70 backdrop-blur-md transition-colors hover:border-[#F45D9B]/50 hover:text-white"
              >
                <span>{country}</span>
                <span className="font-mono text-[10px] text-[#F45D9B]">{campuses.length}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── Country Sections ── */}
      <section className="border-t border-white/10 bg-[#05020c] px-5 py-16 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-6xl space-y-16">
          {groupedCampuses.map(({ country, campuses }) => (
            <div key={country} id={countryAnchor(country)} className="scroll-mt-24">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.16em] text-[#F45D9B]">
                    <MapPin className="h-3.5 w-3.5" />
                    REGION
                  </div>
                  <h2 className="font-geist text-2xl font-black tracking-[-0.04em] text-white sm:text-3xl">
                    {country}
                  </h2>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 font-mono text-[11px] font-bold text-white/60">
                  {campuses.length} {campuses.length === 1 ? 'CAMPUS' : 'CAMPUSES'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {campuses.map((campus) => (
                  <article
                    key={campus.slug}
                    className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl transition-all hover:border-[#F45D9B]/40 hover:bg-white/[0.05]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="rounded-full border border-[#F45D9B]/25 bg-[#F45D9B]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.1em] text-[#F45D9B]">
                          {campus.shortName}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/40">
                          {campus.type}
                        </span>
                      </div>

                      <h3 className="mt-3 text-base font-bold leading-snug text-white">
                        <Link
                          href={`/campus/${campus.slug}`}
                          className="transition-colors hover:text-[#F45D9B]"
                        >
                          {campus.name}
                        </Link>
                      </h3>

                      <div className="mt-2.5 space-y-1.5 text-xs text-white/55">
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F45D9B]/80" />
                          <span>{campus.location}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 shrink-0 text-[#F45D9B]/80" />
                          <span>{campus.studentsCount} campus size</span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-white/8 pt-4">
                      <Link
                        href={`/campus/${campus.slug}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white/[0.07] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#F45D9B] hover:text-white"
                      >
                        <Compass className="h-3.5 w-3.5" />
                        Campus Hub
                      </Link>
                      <Link
                        href={`/tea/${campus.slug}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#F45D9B]/30 bg-[#F45D9B]/10 px-3.5 py-2 text-xs font-bold text-[#F45D9B] transition-colors hover:bg-[#F45D9B]/20"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Campus Tea
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <section className="border-t border-white/10 bg-[#07030d] px-5 py-16 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-4xl rounded-3xl border border-[#F45D9B]/25 bg-[#F45D9B]/[0.07] p-8 text-center sm:p-10">
          <h2 className="font-geist text-2xl font-black tracking-[-0.04em] text-white sm:text-3xl">
            Don&apos;t see your campus yet?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/65">
            Sign in with Google or Magic Link and jump into the global confessions feed, or reach
            out so we can spin up a dedicated hub for your university.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/confessions"
              className="inline-flex items-center gap-2 rounded-full bg-[#F45D9B] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(244,93,155,0.35)] transition-transform hover:scale-[1.03]"
            >
              Open Global Confessions
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
            >
              Request Your Campus
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
