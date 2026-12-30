import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Ghost,
  Globe,
  Scale,
} from 'lucide-react';
import { competitorList } from '../../src/seo/data/competitors';
import { Footer } from '../../src/components/Footer';

const CATEGORY_GROUPS = [
  {
    id: 'campus-feeds',
    label: 'Anonymous Campus Feeds',
    description: 'University confession boards with browser access and real 1-on-1 conversations.',
    slugs: ['yikyak', 'fizz', 'jodel', 'whisper'],
  },
  {
    id: 'video-chat',
    label: 'Random Video Chat',
    description: 'Check who you meet, how you start and which controls to look for.',
    slugs: ['omegle', 'ometv', 'azar', 'monkey', 'chatroulette'],
  },
  {
    id: 'dating-matching',
    label: 'Mainstream Dating & Matching',
    description: 'Compare dating prompts, college discovery and ways to meet classmates.',
    slugs: ['tinder', 'bumble', 'hinge'],
  },
  {
    id: 'communities',
    label: 'Campus Communities & Chat',
    description: 'Open campus discovery beyond private server invite links.',
    slugs: ['discord', 'reddit'],
  },
] as const;

export const metadata: Metadata = {
  title: 'Othrhalff Comparisons – 14 Alternatives for College Students',
  description:
    'Compare Othrhalff side by side with Tinder, Bumble, Hinge, Yik Yak, Fizz, Omegle, OmeTV, Azar, Monkey, Jodel, Whisper, Reddit, Chatroulette, and Discord for campus connections, anonymous confessions, and moderated student chat.',
  alternates: {
    canonical: 'https://www.othrhalff.in/vs',
  },
  openGraph: {
    title: 'Othrhalff Comparisons – 14 Alternatives for College Students',
    description:
      'Side-by-side breakdowns of Othrhalff against 14 mainstream social apps, anonymous campus boards, random video chats, and student communities.',
    url: 'https://www.othrhalff.in/vs',
    type: 'website',
    images: [
      {
        url: 'https://www.othrhalff.in/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Othrhalff App Comparisons',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Othrhalff Comparisons – 14 Alternatives for College Students',
    description:
      'Compare Othrhalff with Tinder, Bumble, Hinge, Yik Yak, Fizz, Omegle, OmeTV, Azar, Monkey, Jodel, Whisper, Reddit, Chatroulette, and Discord.',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function ComparisonsHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Othrhalff Competitor Comparisons',
        description: `Side-by-side comparisons of Othrhalff against ${competitorList.length} social apps, anonymous boards, random video chats, and student communities.`,
        url: 'https://www.othrhalff.in/vs',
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
        ],
      },
      {
        '@type': 'ItemList',
        name: 'Othrhalff Comparisons',
        numberOfItems: competitorList.length,
        itemListElement: competitorList.map((comp, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: `Othrhalff vs ${comp.name}`,
          url: `https://www.othrhalff.in/vs/${comp.slug}`,
        })),
      },
    ],
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#09090B] font-sans text-zinc-100 selection:bg-white selection:text-zinc-950">
      <style
        dangerouslySetInnerHTML={{
          __html: `.font-geist { font-family: Geist, ui-sans-serif, system-ui, sans-serif; }`,
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Organic ambient light pools */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -left-40 -top-32 h-[38rem] w-[38rem] rounded-full blur-[150px]"
          style={{ background: 'rgba(244, 93, 155, 0.11)' }}
        />
        <div
          className="absolute -right-32 top-24 h-[34rem] w-[34rem] rounded-full blur-[160px]"
          style={{ background: 'rgba(124, 58, 237, 0.09)' }}
        />
        <div
          className="absolute bottom-[-10rem] left-1/3 h-[30rem] w-[36rem] rounded-full blur-[160px]"
          style={{ background: 'rgba(79, 70, 229, 0.06)' }}
        />
      </div>

      {/* Minimal Sticky Header */}
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#09090B]/70 backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="group flex shrink-0 items-center gap-2">
            <Ghost className="h-5 w-5 text-[#F45D9B] transition-transform duration-300 group-hover:scale-105" />
            <span className="font-geist text-[15px] font-bold tracking-tight text-white">
              Othr<span className="text-zinc-400">Halff</span>
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-[13px] font-medium text-zinc-400 md:flex"
          >
            <Link href="/" className="transition-colors hover:text-white">Home</Link>
            <Link href="/vs" className="text-white transition-colors">Compare</Link>
            <Link href="/campus" className="transition-colors hover:text-white">Campuses</Link>
            <Link href="/confessions" className="transition-colors hover:text-white">Confessions</Link>
            <Link href="/blog" className="transition-colors hover:text-white">Blog</Link>
          </nav>

          <Link
            href="/login"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
          >
            Get Started
          </Link>
        </div>
      </header>

      <main className="relative z-10">
        {/* Centered Editorial Hero */}
        <section className="px-5 pt-20 pb-14 text-center sm:px-8 sm:pt-28 sm:pb-16">
          <div className="mx-auto max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.05] px-3.5 py-1.5 text-[11px] font-medium text-zinc-300">
              <Scale className="h-3.5 w-3.5 text-[#F45D9B]" />
              <span>{competitorList.length} honest comparisons</span>
            </div>

            <h1 className="font-geist text-4xl font-bold leading-[1.02] tracking-[-0.04em] text-white sm:text-6xl">
              Compare OthrHalff
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-[17px]">
              Calm, side-by-side breakdowns across campus feeds, video chat apps, dating decks,
              and student communities — grounded in how each platform actually works.
            </p>

            {/* Segmented Category Jump Bar */}
            <nav
              aria-label="Comparison categories"
              className="mt-10 flex flex-wrap items-center justify-center gap-2"
            >
              <a
                href="#all-comparisons"
                className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
              >
                All Comparisons
              </a>
              {CATEGORY_GROUPS.map((group) => (
                <a
                  key={group.id}
                  href={`#${group.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.18] hover:bg-white/[0.08] hover:text-white"
                >
                  <span>{group.label}</span>
                  <span className="text-[10px] text-zinc-500">{group.slugs.length}</span>
                </a>
              ))}
            </nav>
          </div>
        </section>

        {/* Organized Hairline Sections */}
        <section id="all-comparisons" className="scroll-mt-20 px-5 pb-20 sm:px-8 sm:pb-24">
          <div className="mx-auto max-w-6xl space-y-16">
            {CATEGORY_GROUPS.map((group) => {
              const items = group.slugs
                .map((s) => competitorList.find((c) => c.slug === s))
                .filter((c): c is (typeof competitorList)[number] => Boolean(c));

              return (
                <div key={group.id} id={group.id} className="scroll-mt-24">
                  <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.07] pb-4">
                    <div>
                      <h2 className="font-geist text-xl font-semibold tracking-[-0.025em] text-white sm:text-2xl">
                        {group.label}
                      </h2>
                      <p className="mt-1 text-sm text-zinc-400">{group.description}</p>
                    </div>
                    <span className="text-xs font-medium text-zinc-500">
                      {items.length} {items.length === 1 ? 'comparison' : 'comparisons'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((comp) => (
                      <Link
                        key={comp.slug}
                        href={`/vs/${comp.slug}`}
                        className="group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6 transition-all duration-200 hover:border-white/[0.14] hover:bg-white/[0.05]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-medium text-zinc-400">
                              {comp.category}
                            </span>
                            <span className="text-[11px] text-zinc-500">
                              {comp.features.length} criteria
                            </span>
                          </div>

                          <h3 className="mt-3 font-geist text-lg font-semibold tracking-[-0.02em] text-white">
                            OthrHalff vs {comp.name}
                          </h3>

                          <p className="mt-2.5 line-clamp-3 text-[13.5px] leading-relaxed text-zinc-400">
                            {comp.bestFor || comp.summary}
                          </p>
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4 text-xs font-medium text-zinc-300 transition-colors group-hover:text-white">
                          <span>Compare</span>
                          <ArrowRight className="h-3.5 w-3.5 text-zinc-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-white" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Related Guides */}
        <section className="border-t border-white/[0.06] px-5 py-16 sm:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-6 flex items-center gap-2 text-xs font-medium text-zinc-400">
              <BookOpen className="h-3.5 w-3.5 text-[#F45D9B]" />
              <span>Further reading</span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Link
                href="/blog/yik-yak-and-fizz-alternatives-for-college-students"
                className="group flex items-start justify-between gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6 transition-all hover:border-white/[0.14] hover:bg-white/[0.05]"
              >
                <div>
                  <p className="text-[11px] font-medium text-zinc-500">Campus Culture</p>
                  <h3 className="mt-1.5 font-geist text-base font-semibold tracking-[-0.015em] text-white">
                    Yik Yak &amp; Fizz Alternatives for College Students
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                    How anonymous campus feeds compare on moderation, reach, and web access.
                  </p>
                </div>
                <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500 transition-colors group-hover:text-white" />
              </Link>

              <Link
                href="/blog/safe-omegle-alternative-for-college-students-india"
                className="group flex items-start justify-between gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6 transition-all hover:border-white/[0.14] hover:bg-white/[0.05]"
              >
                <div>
                  <p className="text-[11px] font-medium text-zinc-500">Safety Guide</p>
                  <h3 className="mt-1.5 font-geist text-base font-semibold tracking-[-0.015em] text-white">
                    Safe Omegle Alternatives for College Students in India
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                    What to look for in moderated, account-based 1-on-1 conversation platforms.
                  </p>
                </div>
                <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500 transition-colors group-hover:text-white" />
              </Link>
            </div>
          </div>
        </section>

        {/* Calm CTA Band */}
        <section className="px-5 pb-20 sm:px-8 sm:pb-24">
          <div className="mx-auto max-w-6xl rounded-3xl border border-white/[0.08] bg-white/[0.03] px-6 py-12 text-center backdrop-blur-xl sm:px-10 sm:py-14">
            <h2 className="font-geist text-2xl font-bold tracking-[-0.03em] text-white sm:text-3xl">
              Try a calmer, campus-first space
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-[15px]">
              Sign in with Google or Magic Link to browse 120 university hubs, anonymous confession
              boards, and live 1-on-1 conversations.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
              >
                <span>Try OthrHalff Free</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/campus"
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.03] px-6 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.08]"
              >
                <Globe className="h-4 w-4 text-zinc-400" />
                <span>Browse Campuses</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
