import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Compass,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  calculateCompatibility,
  personalityTypes,
  type CompatibilityPair,
} from '../../src/seo/data/personalityTypes';

function getTierBadgeClasses(tier: CompatibilityPair['chemistryTier']) {
  switch (tier) {
    case 'Peak Synergy':
      return 'border-[#F45D9B]/40 bg-[#F45D9B]/15 text-[#F45D9B]';
    case 'Dynamic Chemistry':
      return 'border-violet-400/35 bg-violet-500/15 text-violet-300';
    case 'Complementary Balance':
      return 'border-sky-400/30 bg-sky-500/10 text-sky-300';
    default:
      return 'border-amber-400/30 bg-amber-500/10 text-amber-300';
  }
}

export const metadata: Metadata = {
  title: 'Personality Compatibility Index – All 136 Archetype Pairings',
  description:
    'Explore all 136 canonical personality compatibility pairings across the 16 MBTI archetypes. Compare synergy scores, communication prompts, and take the Othrhalff Vibe Quiz.',
  alternates: {
    canonical: 'https://www.othrhalff.in/compatibility',
  },
  openGraph: {
    title: 'Personality Compatibility Index – All 136 Archetype Pairings',
    description:
      'Browse all 136 unique personality type pairings, synergy scores, and conversation starters on Othrhalff.',
    url: 'https://www.othrhalff.in/compatibility',
    type: 'website',
    images: [
      {
        url: 'https://www.othrhalff.in/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Othrhalff Personality Compatibility Index',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Personality Compatibility Index – All 136 Archetype Pairings',
    description:
      'Browse all 136 canonical personality compatibility pairings and take the Vibe Quiz on Othrhalff.',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function CompatibilityHubPage() {
  const sortedTypes = [...personalityTypes].sort((a, b) =>
    a.code < b.code ? -1 : a.code > b.code ? 1 : 0
  );

  // 136 canonical unordered pairings: codeA <= codeB
  const groupedPairs = sortedTypes.map((typeA, i) => ({
    typeA,
    pairs: sortedTypes.slice(i).map((typeB) => ({
      slug: `${typeA.code.toLowerCase()}-and-${typeB.code.toLowerCase()}`,
      pair: calculateCompatibility(typeA.code, typeB.code),
    })),
  }));

  const totalPairs = groupedPairs.reduce((acc, g) => acc + g.pairs.length, 0);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Othrhalff Personality Compatibility Index',
        description: `Browse all ${totalPairs} canonical unordered personality compatibility pairings across the 16 personality archetypes.`,
        url: 'https://www.othrhalff.in/compatibility',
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
        ],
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
        <div className="pointer-events-none absolute left-[6%] top-[12%] h-[30rem] w-[30rem] rounded-full bg-[#F45D9B]/20 blur-[140px]" />
        <div className="pointer-events-none absolute right-[8%] top-[24%] h-[24rem] w-[24rem] rounded-full bg-violet-600/15 blur-[120px]" />

        <div className="relative mx-auto max-w-6xl">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-white/40"
          >
            <Link href="/" className="transition-colors hover:text-white/70">
              OTHRHALFF
            </Link>
            <span>/</span>
            <span className="text-[#F45D9B]">COMPATIBILITY</span>
          </nav>

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#F45D9B]/30 bg-[#F45D9B]/10 px-4 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] text-[#F45D9B]">
            <Sparkles className="h-3.5 w-3.5" />
            {sortedTypes.length} ARCHETYPES · {totalPairs} UNIQUE PAIRINGS
          </div>

          <h1 className="font-geist text-4xl font-black leading-[0.92] tracking-[-0.06em] text-white sm:text-6xl lg:text-7xl">
            Compatibility <span className="text-[#F45D9B]">Matrix</span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/65 sm:text-lg">
            Every unique unordered pairing across the 16 personality archetypes — sorted
            alphabetically so each duo has one canonical report with synergy scores, communication
            styles, and icebreakers.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/vibe"
              className="inline-flex items-center gap-2 rounded-full bg-[#F45D9B] px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_32px_rgba(244,93,155,0.4)] transition-all hover:scale-[1.03]"
            >
              <Compass className="h-4 w-4" />
              Take the Vibe Archetype Quiz
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/campus"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-bold text-white transition-all hover:bg-white/10"
            >
              Explore Campus Hubs
            </Link>
          </div>

          {/* Archetype Jump Pills */}
          <div className="mt-10 flex flex-wrap gap-2">
            {groupedPairs.map(({ typeA, pairs }) => (
              <a
                key={typeA.code}
                href={`#${typeA.code.toLowerCase()}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-mono text-xs font-bold text-white/75 backdrop-blur-md transition-colors hover:border-[#F45D9B]/50 hover:text-white"
              >
                <span>{typeA.code}</span>
                <span className="text-[10px] text-[#F45D9B]">{pairs.length}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── Canonical Pairings Grouped by Archetype ── */}
      <section className="border-t border-white/10 bg-[#05020c] px-5 py-16 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-6xl space-y-12">
          {groupedPairs.map(({ typeA, pairs }) => (
            <div
              key={typeA.code}
              id={typeA.code.toLowerCase()}
              className="scroll-mt-24 rounded-3xl border border-white/10 bg-white/[0.025] p-6 backdrop-blur-xl sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/8 pb-5">
                <div>
                  <span className="font-mono text-xs font-bold tracking-[0.14em] text-[#F45D9B]">
                    {typeA.code} · {typeA.archetype.toUpperCase()}
                  </span>
                  <h2 className="mt-1 font-geist text-2xl font-black tracking-[-0.04em] text-white">
                    {typeA.name}
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-white/55">
                    {typeA.tagline}
                  </p>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] font-bold text-white/60">
                  {pairs.length} {pairs.length === 1 ? 'PAIRING' : 'PAIRINGS'}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {pairs.map(({ slug, pair }) => (
                  <Link
                    key={slug}
                    href={`/compatibility/${slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-all hover:border-[#F45D9B]/45 hover:bg-white/[0.06]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-white">
                        {pair.typeA.code} + {pair.typeB.code}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${getTierBadgeClasses(
                          pair.chemistryTier
                        )}`}
                      >
                        {pair.score}%
                      </span>
                    </div>
                    <p className="mt-2 truncate text-[11px] text-white/55">
                      {pair.typeB.name}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-white/40 group-hover:text-[#F45D9B]">
                      <span>{pair.chemistryTier}</span>
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </Link>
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
            Not sure which archetype fits you?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/65">
            Take the Othrhalff Vibe Quiz to discover your personality style, then jump back into
            the compatibility report for your best campus matches.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/vibe"
              className="inline-flex items-center gap-2 rounded-full bg-[#F45D9B] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(244,93,155,0.35)] transition-transform hover:scale-[1.03]"
            >
              <Zap className="h-4 w-4" />
              Take the Vibe Quiz
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
