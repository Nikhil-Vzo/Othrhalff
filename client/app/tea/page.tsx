import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Flame,
  Ghost,
  Globe,
  MapPin,
  MessageCircle,
  MessageSquarePlus,
  ShieldCheck,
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
  title: 'Campus Confession Boards – 95 University Tea Hubs',
  description:
    'Browse anonymous campus confession boards across 95 universities worldwide. Read campus tea, local topics, and community-moderated discussions or post without revealing your identity on Othrhalff.',
  alternates: {
    canonical: 'https://www.othrhalff.in/tea',
  },
  openGraph: {
    title: 'Campus Confession Boards – 95 University Tea Hubs',
    description:
      'Find your university confession board on Othrhalff. Anonymous posting without revealing your identity across 95 campuses worldwide.',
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
    title: 'Campus Confession Boards – 95 University Tea Hubs',
    description:
      'Anonymous campus confession boards across 95 universities on Othrhalff.',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function TeaDirectoryPage() {
  const groupedCampuses = COUNTRY_ORDER.map((country) => ({
    country,
    campuses: campusList.filter((c) => c.country === country),
  })).filter((group) => group.campuses.length > 0);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Othrhalff Campus Confession Boards',
        description: `Directory of ${campusList.length} anonymous university confession boards across ${groupedCampuses.length} countries on Othrhalff.`,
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
            name: 'Campus Confessions',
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
    <main className="min-h-screen bg-[#07030d] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden px-5 pt-28 pb-16 sm:px-10 lg:px-16">
        <div className="pointer-events-none absolute right-[8%] top-[10%] h-[28rem] w-[28rem] rounded-full bg-[#ff007f]/18 blur-[140px]" />
        <div className="pointer-events-none absolute bottom-0 left-[10%] h-[24rem] w-[24rem] rounded-full bg-violet-600/15 blur-[120px]" />

        <div className="relative mx-auto max-w-6xl">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-white/40"
          >
            <Link href="/" className="transition-colors hover:text-white/70">
              OTHRHALFF
            </Link>
            <span>/</span>
            <span className="text-[#F45D9B]">TEA</span>
          </nav>

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#F45D9B]/30 bg-[#F45D9B]/10 px-4 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] text-[#F45D9B]">
            <Flame className="h-3.5 w-3.5" />
            {campusList.length} ANONYMOUS CONFESSION BOARDS
          </div>

          <h1 className="font-geist text-4xl font-black leading-[0.92] tracking-[-0.06em] text-white sm:text-6xl lg:text-7xl">
            Campus <span className="text-[#F45D9B]">Tea</span> &amp; Confessions
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/65 sm:text-lg">
            Pick your university board to read campus confessions, hostel stories, and local
            topics — with anonymous posting without revealing your identity and active community
            moderation.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/confessions"
              className="inline-flex items-center gap-2 rounded-full bg-[#F45D9B] px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_32px_rgba(244,93,155,0.4)] transition-all hover:scale-[1.03]"
            >
              <MessageSquarePlus className="h-4 w-4" />
              Open Global Confessions
            </Link>
            <Link
              href="/campus"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-bold text-white transition-all hover:bg-white/10"
            >
              <Globe className="h-4 w-4" />
              Explore Campus Hubs
            </Link>
          </div>

          <div className="mt-8 inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs text-white/65 backdrop-blur-md">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#F45D9B]" />
            <span>
              Anonymous posts hide your display identity on the feed while reporting and moderation
              tools help keep boards safe.
            </span>
          </div>

          {/* Country Jump Nav */}
          <div className="mt-8 flex flex-wrap gap-2">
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

      {/* ── Grouped Tea Boards ── */}
      <section className="border-t border-white/10 bg-[#05020c] px-5 py-16 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-6xl space-y-16">
          {groupedCampuses.map(({ country, campuses }) => (
            <div key={country} id={countryAnchor(country)} className="scroll-mt-24">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.16em] text-[#F45D9B]">
                    <MapPin className="h-3.5 w-3.5" />
                    CONFESSION BOARDS
                  </div>
                  <h2 className="font-geist text-2xl font-black tracking-[-0.04em] text-white sm:text-3xl">
                    {country}
                  </h2>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 font-mono text-[11px] font-bold text-white/60">
                  {campuses.length} {campuses.length === 1 ? 'BOARD' : 'BOARDS'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {campuses.map((campus) => (
                  <article
                    key={campus.slug}
                    className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl transition-all hover:border-[#F45D9B]/40 hover:bg-white/[0.05]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F45D9B]/25 bg-[#F45D9B]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] text-[#F45D9B]">
                          <Ghost className="h-3 w-3" />
                          {campus.shortName} TEA
                        </span>
                        <span className="truncate font-mono text-[10px] text-white/40">
                          {campus.location}
                        </span>
                      </div>

                      <h3 className="mt-3 text-base font-bold leading-snug text-white">
                        <Link
                          href={`/tea/${campus.slug}`}
                          className="transition-colors hover:text-[#F45D9B]"
                        >
                          {campus.name} Confessions
                        </Link>
                      </h3>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {campus.popularTopics.slice(0, 3).map((topic) => (
                          <span
                            key={topic}
                            className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-white/55"
                          >
                            #{topic.replace(/\s+/g, '')}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/8 pt-4">
                      <Link
                        href={`/tea/${campus.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F45D9B] transition-colors hover:text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Open Board
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                      <Link
                        href={`/campus/${campus.slug}`}
                        className="text-[11px] font-medium text-white/45 transition-colors hover:text-white/80"
                      >
                        Campus Hub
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
            Want to see what every campus is talking about?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/65">
            Head to the main confessions feed to browse recent anonymous posts, react, and drop
            your own campus tea without revealing your identity.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/confessions"
              className="inline-flex items-center gap-2 rounded-full bg-[#F45D9B] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(244,93,155,0.35)] transition-transform hover:scale-[1.03]"
            >
              <MessageSquarePlus className="h-4 w-4" />
              Post on Global Confessions
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
