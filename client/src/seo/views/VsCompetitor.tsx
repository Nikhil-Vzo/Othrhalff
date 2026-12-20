
import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Ghost,
  Globe,
  MessageSquare,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { competitorList, type CompetitorData } from '../data/competitors';
import { blogPosts } from '../../data/blogPosts';
import { Footer } from '../../components/Footer';

export type { CompetitorData };
export { competitorList };

export const VsCompetitor: React.FC<{ competitorSlug?: string }> = ({ competitorSlug }) => {
  const slug = competitorSlug || 'tinder';
  const comp = competitorList.find((c) => c.slug === slug) || competitorList[0];
  const others = competitorList.filter((c) => c.slug !== comp.slug);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#09090B] font-sans text-zinc-100 selection:bg-white selection:text-zinc-950">
      <style>{`.font-geist { font-family: Geist, ui-sans-serif, system-ui, sans-serif; }`}</style>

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
          className="absolute bottom-[-10rem] left-1/3 h-[28rem] w-[34rem] rounded-full blur-[160px]"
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
        {/* Luma Event-Page Split Hero */}
        <section className="px-5 pt-12 pb-14 sm:px-8 sm:pt-16 sm:pb-16">
          <div className="mx-auto max-w-6xl">
            <nav
              aria-label="Breadcrumb"
              className="mb-8 flex flex-wrap items-center gap-2 text-xs text-zinc-500"
            >
              <Link href="/" className="transition-colors hover:text-zinc-200">Home</Link>
              <span>/</span>
              <Link href="/vs" className="transition-colors hover:text-zinc-200">Compare</Link>
              <span>/</span>
              <span className="text-zinc-300">{comp.name}</span>
            </nav>

            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
              {/* Left Column */}
              <div>
                <div className="mb-5 inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.05] px-3.5 py-1 text-[11px] font-medium text-zinc-300">
                  {comp.category}
                </div>

                <h1 className="font-geist text-4xl font-bold leading-[1.03] tracking-[-0.04em] text-white sm:text-5xl lg:text-[54px]">
                  {comp.name} vs OthrHalff
                </h1>

                <p className="mt-5 max-w-2xl text-lg font-medium leading-snug text-zinc-200">
                  {comp.tagline}
                </p>

                <p className="mt-4 max-w-2xl text-[15.5px] leading-[1.75] text-zinc-400">
                  {comp.summary}
                </p>
              </div>

              {/* Right Column: Luma RSVP-Style At a Glance / Switch Card */}
              <aside className="rounded-3xl border border-white/[0.1] bg-white/[0.035] p-6 backdrop-blur-2xl">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                  At a glance
                </p>

                {comp.bestFor && (
                  <p className="mt-3 text-[13.5px] leading-relaxed text-zinc-200">
                    {comp.bestFor}
                  </p>
                )}

                <div className="mt-5 divide-y divide-white/[0.06] border-y border-white/[0.06] text-[13px]">
                  <div className="flex items-center gap-3 py-3 text-zinc-300">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                    <span>Google or Magic Link sign-in</span>
                  </div>
                  <div className="flex items-center gap-3 py-3 text-zinc-300">
                    <Users className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                    <span>95+ university campus hubs</span>
                  </div>
                  <div className="flex items-center gap-3 py-3 text-zinc-300">
                    <MessageSquare className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                    <span>Anonymous boards &amp; reporting tools</span>
                  </div>
                </div>

                <div className="mt-6 space-y-2.5">
                  <Link
                    href="/login"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
                  >
                    <span>Try OthrHalff Free</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/campus"
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.025] px-5 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/[0.07] hover:text-white"
                  >
                    <Globe className="h-4 w-4 text-zinc-400" />
                    <span>Browse Campuses</span>
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* Ultra-Clean Feature Matrix */}
        <section className="px-5 py-12 sm:px-8 sm:py-16">
          <div className="mx-auto max-w-6xl">
            <div className="mb-7">
              <h2 className="font-geist text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
                Feature comparison
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                How OthrHalff and {comp.name} differ across day-to-day student use.
              </p>
            </div>

            <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025]">
              <table className="w-full table-fixed text-left text-[13px] leading-relaxed sm:text-base">
                <caption className="sr-only">{comp.name} and OthrHalff compared for college students</caption>
                <thead className="bg-white/5">
                  <tr>{['Feature', 'OthrHalff', comp.name].map(label => (
                    <th key={label} scope="col" className="px-2 py-4 sm:px-6 font-semibold">{label}</th>
                  ))}</tr>
                </thead>
                <tbody>{comp.features.map(row => (
                  <tr key={row.name} className="border-t border-white/10 align-top [overflow-wrap:anywhere]">
                    <th scope="row" className="p-2 py-4 font-medium sm:p-6">{row.name}</th>
                    <td className="p-2 py-4 text-pink-100 sm:p-6">{row.othrhalff}</td>
                    <td className="p-2 py-4 text-zinc-300 sm:p-6">{row.competitor}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <p className="mt-4 text-sm text-zinc-400">Written by OthrHalff. Check the <a className="underline underline-offset-4 hover:text-white" href={comp.source[1]}>{comp.source[0]}</a> for details. Access and features can vary by region.</p>
          </div>
        </section>

        {/* Calm Verdict Panel */}
        <section className="px-5 py-8 sm:px-8 sm:py-10">
          <div className="mx-auto max-w-6xl rounded-3xl border border-white/[0.1] bg-gradient-to-br from-white/[0.05] to-white/[0.02] p-7 backdrop-blur-xl sm:p-9">
            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#F45D9B]">
              A campus example
            </p>
            <p className="mt-3 max-w-3xl font-geist text-xl font-medium leading-relaxed tracking-[-0.02em] text-white sm:text-2xl">
              {comp.verdict}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
              >
                <span>Try OthrHalff Free</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/vs"
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.025] px-5 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/[0.07] hover:text-white"
              >
                All comparisons
              </Link>
            </div>
          </div>
        </section>

        {/* Hairline FAQ Accordion */}
        {comp.faqs && comp.faqs.length > 0 && (
          <section className="px-5 py-12 sm:px-8 sm:py-16">
            <div className="mx-auto max-w-4xl">
              <h2 className="font-geist text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
                Frequently asked questions
              </h2>

              <div className="mt-6 divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]">
                {comp.faqs.map((faq) => (
                  <details key={faq.question} className="group px-5 py-4 sm:px-6">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-zinc-100">
                      <span>{faq.question}</span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 group-open:rotate-180 group-open:text-white" />
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed text-zinc-400">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Related Guides */}
        <section className="border-t border-white/[0.06] px-5 py-14 sm:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-5 flex items-center gap-2 text-xs font-medium text-zinc-400">
              <BookOpen className="h-3.5 w-3.5 text-[#F45D9B]" />
              <span>Related guides</span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {blogPosts.filter(post => comp.guides.includes(post.slug)).map(post => (
                <Link key={post.slug} href={'/blog/' + post.slug} className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-5 hover:bg-white/5">
                  <div className="flex-1">
                    <p className="text-xs text-pink-300">{post.category}</p>
                    <h3 className="mt-2 font-semibold text-white">{post.title}</h3>
                    <p className="mt-2 text-sm text-zinc-400">{post.metaDescription}</p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Other Comparisons Grid */}
        <section className="px-5 pb-20 sm:px-8 sm:pb-24">
          <div className="mx-auto max-w-6xl">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-geist text-lg font-semibold tracking-[-0.02em] text-white">
                Other comparisons
              </h2>
              <Link
                href="/vs"
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
              >
                <span>View all {competitorList.length}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((c) => (
                <Link
                  key={c.slug}
                  href={`/vs/${c.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3.5 transition-all hover:border-white/[0.14] hover:bg-white/[0.05]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-100 group-hover:text-white">
                      OthrHalff vs {c.name}
                    </p>
                    <p className="truncate text-[11px] text-zinc-500">{c.category}</p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-zinc-600 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default VsCompetitor;
