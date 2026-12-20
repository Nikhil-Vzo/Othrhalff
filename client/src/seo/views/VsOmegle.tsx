"use client";

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Ghost,
  Globe,
  MessageSquare,
  Minus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { competitorList } from '../data/competitors';
import { Footer } from '../../components/Footer';

const omegleFeatures = [
  { name: 'Account Sign-In', othrhalff: 'Google or Magic Link Sign-In', omegle: 'No Account Required', othrhalffHas: true, omegleHas: false },
  { name: 'Campus-Specific Matching', othrhalff: 'Organized Around Campus Communities', omegle: 'Random Global Strangers', othrhalffHas: true, omegleHas: false },
  { name: 'Speed Video Chat', othrhalff: 'Built-in 1-on-1 Video Chat', omegle: 'Shut Down in 2023', othrhalffHas: true, omegleHas: false },
  { name: 'Anonymous Confession Board', othrhalff: 'Campus-Specific Confession Feed', omegle: 'Not Available', othrhalffHas: true, omegleHas: false },
  { name: 'Moderation & Safety', othrhalff: 'Moderation & Reporting Tools', omegle: 'Shut Down Due to Safety Issues', othrhalffHas: true, omegleHas: false },
  { name: 'Persistent Matches & Chat', othrhalff: 'Keep Connections After the Call', omegle: 'One-Time Anonymous Only', othrhalffHas: true, omegleHas: false },
  { name: 'Available in India', othrhalff: 'Built Around Indian Campuses', omegle: 'Shut Down / Unavailable', othrhalffHas: true, omegleHas: false },
];

export const VsOmegle: React.FC = () => {
  const omegleData = competitorList.find((c) => c.slug === 'omegle');
  const others = competitorList.filter((c) => c.slug !== 'omegle');
  const faqs = omegleData?.faqs ?? [];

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
              <span className="text-zinc-300">Omegle</span>
            </nav>

            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
              {/* Left Column */}
              <div>
                <div className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.05] px-3.5 py-1 text-[11px] font-medium text-zinc-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Campus-focused Omegle alternative</span>
                </div>

                <h1 className="font-geist text-4xl font-bold leading-[1.03] tracking-[-0.04em] text-white sm:text-5xl lg:text-[54px]">
                  OthrHalff vs Omegle
                </h1>

                <p className="mt-5 max-w-2xl text-lg font-medium leading-snug text-zinc-200">
                  A moderated, campus-focused Omegle alternative for university students in India.
                </p>

                <p className="mt-4 max-w-2xl text-[15.5px] leading-[1.75] text-zinc-400">
                  {omegleData?.summary}
                </p>
              </div>

              {/* Right Column: Luma RSVP-Style At a Glance / Switch Card */}
              <aside className="rounded-3xl border border-white/[0.1] bg-white/[0.035] p-6 backdrop-blur-2xl">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                  At a glance
                </p>

                <p className="mt-3 text-[13.5px] leading-relaxed text-zinc-200">
                  {omegleData?.bestFor ||
                    'College students searching for spontaneous 1-on-1 conversations in an account-based, moderated campus setting.'}
                </p>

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
                    <span>Persistent matches &amp; reporting tools</span>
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

        {/* Editorial Context Section */}
        <section className="px-5 py-8 sm:px-8 sm:py-10">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-geist text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
              Why students look for an Omegle alternative
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-500">
                  What happened
                </p>
                <p className="mt-3 text-[14.5px] leading-[1.75] text-zinc-300">
                  The original service closed in November 2023. Similar names can belong to different operators. Check the <a className="underline" href="https://www.esafety.gov.au/key-topics/esafety-guide/omegle">eSafety guide to Omegle</a> before following a link shared as a relaunch.
                </p>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-500">
                  What students need instead
                </p>
                <p className="mt-3 text-[14.5px] leading-[1.75] text-zinc-300">
                  Students looking for a moderated 1-on-1 chat need spontaneity without losing accountability. Account sign-in via Google or Magic Link, campus-organized hubs, persistent matching, and clear reporting tools give everyday college conversations a calmer foundation.
                </p>
              </div>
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
                Side-by-side breakdown of OthrHalff and Omegle across 7 criteria.
              </p>
            </div>

            {/* Desktop Hairline Matrix */}
            <div className="hidden overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.025] backdrop-blur-xl sm:block">
              <div className="grid grid-cols-[1.25fr_1fr_1fr] border-b border-white/[0.07] bg-white/[0.03] px-6 py-4 text-xs font-medium text-zinc-400">
                <div>Feature</div>
                <div className="text-white">OthrHalff</div>
                <div>Omegle</div>
              </div>

              <div className="divide-y divide-white/[0.06]">
                {omegleFeatures.map((f) => (
                  <div
                    key={f.name}
                    className="grid grid-cols-[1.25fr_1fr_1fr] items-center gap-4 px-6 py-5 transition-colors hover:bg-white/[0.02]"
                  >
                    <div className="pr-4 text-sm font-medium text-zinc-100">{f.name}</div>
                    <div className="flex items-center gap-2.5 text-[13px] text-zinc-200">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span>{f.othrhalff}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-[13px] text-zinc-400">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/[0.04] text-zinc-600">
                        {f.omegleHas ? (
                          <Check className="h-3.5 w-3.5 text-zinc-300" />
                        ) : (
                          <Minus className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <span>{f.omegle}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mobile Stacked Cards */}
            <div className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025] sm:hidden">
              {omegleFeatures.map((f) => (
                <div key={f.name} className="p-4">
                  <p className="text-sm font-medium text-white">{f.name}</p>
                  <div className="mt-3 space-y-2 text-[13px]">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-zinc-400">OthrHalff</span>
                      <span className="inline-flex items-center gap-1.5 text-right text-zinc-200">
                        <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span>{f.othrhalff}</span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-zinc-500">Omegle</span>
                      <span className="inline-flex items-center gap-1.5 text-right text-zinc-400">
                        {f.omegleHas ? (
                          <Check className="h-3.5 w-3.5 shrink-0 text-zinc-300" />
                        ) : (
                          <Minus className="h-3.5 w-3.5 shrink-0 text-zinc-600" />
                        )}
                        <span>{f.omegle}</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Calm Verdict Panel */}
        <section className="px-5 py-8 sm:px-8 sm:py-10">
          <div className="mx-auto max-w-6xl rounded-3xl border border-white/[0.1] bg-gradient-to-br from-white/[0.05] to-white/[0.02] p-7 backdrop-blur-xl sm:p-9">
            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#F45D9B]">
              The verdict
            </p>
            <p className="mt-3 max-w-3xl font-geist text-xl font-medium leading-relaxed tracking-[-0.02em] text-white sm:text-2xl">
              Othrhalff is a compelling Omegle alternative for college students. It keeps the spontaneity of 1-on-1 conversations while adding account sign-in via Google or Magic Link, campus-organized communities, persistent matches, and moderation and reporting tools.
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
                href="/safety"
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.025] px-5 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/[0.07] hover:text-white"
              >
                Safety Center
              </Link>
            </div>
          </div>
        </section>

        {/* Hairline FAQ Accordion */}
        {faqs.length > 0 && (
          <section className="px-5 py-12 sm:px-8 sm:py-16">
            <div className="mx-auto max-w-4xl">
              <h2 className="font-geist text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
                Frequently asked questions
              </h2>

              <div className="mt-6 divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]">
                {faqs.map((faq) => (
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
              <Link
                href="/blog/safe-omegle-alternative-for-college-students-india"
                className="group flex items-start justify-between gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 transition-all hover:border-white/[0.14] hover:bg-white/[0.05]"
              >
                <div>
                  <p className="text-[11px] font-medium text-zinc-500">Safety Guide</p>
                  <h3 className="mt-1 font-geist text-[15px] font-semibold text-white">
                    Safe Omegle Alternatives for College Students in India
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-zinc-400">
                    What to look for in moderated, account-based 1-on-1 conversations.
                  </p>
                </div>
                <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500 transition-colors group-hover:text-white" />
              </Link>

              <Link
                href="/blog/random-video-chat-alternatives-ometv-azar-monkey-safety"
                className="group flex items-start justify-between gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 transition-all hover:border-white/[0.14] hover:bg-white/[0.05]"
              >
                <div>
                  <p className="text-[11px] font-medium text-zinc-500">Campus Culture</p>
                  <h3 className="mt-1 font-geist text-[15px] font-semibold text-white">
                    OmeTV, Azar and Monkey compared
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-zinc-400">
                    Check camera privacy, filter costs and features for chatting with friends.
                  </p>
                </div>
                <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500 transition-colors group-hover:text-white" />
              </Link>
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

export default VsOmegle;
