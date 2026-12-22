import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Ghost } from 'lucide-react';
import {
  calculateCompatibility,
  personalityTypes,
} from '../../src/seo/data/personalityTypes';
import { CompatibilityDirectoryClient } from '../../src/seo/views/CompatibilityDirectoryClient';
import { Footer } from '../../src/components/Footer';

export const metadata: Metadata = {
  title: 'Personality Compatibility Index – All 136 Archetype Pairings',
  description:
    'Explore all 136 canonical personality compatibility pairings across the 16 archetypes. Compare synergy scores, communication styles, and conversation prompts on Othrhalff.',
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
      'Browse all 136 canonical personality compatibility pairings and take the campus archetype quiz on Othrhalff.',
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
    <div className="relative min-h-screen overflow-x-clip bg-[#0c0c10] font-sans text-[#faf9fc] selection:bg-[#ffbbd7] selection:text-[#151017]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <style
        dangerouslySetInnerHTML={{
          __html: `.font-geist { font-family: Geist, Inter, system-ui, sans-serif; } .compat-serif { font-family: Georgia, serif; font-style: italic; font-weight: 400; }`,
        }}
      />

      {/* Soft organic ambient light pools */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -left-32 -top-24 h-[34rem] w-[38rem] rounded-full blur-[150px]"
          style={{ background: 'rgba(244, 93, 155, 0.11)' }}
        />
        <div
          className="absolute -right-28 top-44 h-[30rem] w-[32rem] rounded-full blur-[160px]"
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
            <Link href="/vibe" className="transition-colors hover:text-white">
              Personality quiz
            </Link>
            <Link href="/compatibility" className="text-white">
              Compatibility
            </Link>
            <Link href="/campus" className="transition-colors hover:text-white">
              Campuses
            </Link>
            <Link href="/tea" className="transition-colors hover:text-white">
              Campus Tea
            </Link>
            <Link href="/blog" className="transition-colors hover:text-white">
              Blog
            </Link>
          </nav>

          <Link
            href="/vibe"
            className="inline-flex shrink-0 items-center rounded-full bg-[#fff2f7] px-4 py-2 text-xs font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
          >
            Take quiz
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pt-14 pb-24 sm:px-8 sm:pt-20">
        {/* Editorial Hero */}
        <section className="max-w-3xl">
          <div className="mb-5 flex items-center gap-0" aria-hidden="true">
            {['infp', 'intj', 'enfp', 'infj'].map((code, i) => (
              <img
                key={code}
                src={`/vibe-art/${code}.svg`}
                alt=""
                width={44}
                height={44}
                className={i > 0 ? '-ml-2.5' : ''}
              />
            ))}
          </div>

          <p className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1 text-[11px] font-medium text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff94bc]" aria-hidden="true" />
            {sortedTypes.length} archetypes · {totalPairs} unique pairings
          </p>

          <h1 className="font-geist mt-5 text-[clamp(42px,6vw,74px)] font-semibold leading-[1.02] tracking-[-0.055em] text-white">
            Personality{' '}
            <span className="compat-serif text-[#ffbbd7]">compatibility.</span>
          </h1>

          <p className="mt-5 max-w-xl text-[16px] leading-[1.7] text-[#c3bfc9] sm:text-[17px]">
            Compare communication styles, synergy scores, and conversation starters across all 136
            unique archetype pairs — informal, honest, and easy to explore.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/vibe"
              className="inline-flex items-center gap-2 rounded-full bg-[#fff2f7] px-6 py-3 text-sm font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
            >
              <span>Find your type first</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link
              href="/campus"
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-5 py-3 text-sm font-medium text-zinc-200 transition-colors hover:border-white/[0.24] hover:text-white"
            >
              Explore campus hubs
            </Link>
          </div>
        </section>

        {/* Interactive Finder & Directory */}
        <section className="mt-14 border-t border-white/[0.08] pt-12">
          <CompatibilityDirectoryClient types={sortedTypes} groupedPairs={groupedPairs} />
        </section>

        {/* Bottom CTA */}
        <section className="mt-20 rounded-3xl border border-white/[0.09] bg-gradient-to-br from-white/[0.045] to-white/[0.015] p-8 text-center sm:p-12">
          <h2 className="font-geist text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
            Not sure which type fits you?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-zinc-400">
            Answer eight campus questions with no sign-in required, then come back to explore
            your strongest matches.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/vibe"
              className="inline-flex items-center gap-2 rounded-full bg-[#fff2f7] px-6 py-3 text-sm font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
            >
              <span>Take the campus personality quiz</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
