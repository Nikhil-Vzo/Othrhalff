'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Compass,
  Ghost,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Footer } from '../../components/Footer';

interface QaItem {
  category: 'Getting Started' | 'Campuses' | 'Confessions' | 'Alternatives';
  question: string;
  answer: string;
  linkLabel: string;
  href: string;
}

const QA_ITEMS: QaItem[] = [
  {
    category: 'Getting Started',
    question: 'What is Othrhalff in one sentence?',
    answer:
      'Othrhalff is a campus-focused web community where college students can browse university hubs, read and post anonymous thoughts, explore personality archetypes, and meet peers for study sessions or conversations.',
    linkLabel: 'Explore all 120 campuses',
    href: '/campus',
  },
  {
    category: 'Getting Started',
    question: 'How do you sign in — do I need a .edu email?',
    answer:
      'No. You can sign in with Google or an email magic link, so students at colleges that do not issue .edu addresses can still participate. Public pages like confessions, campus directories, guides, and the personality quiz can be read without signing in.',
    linkLabel: 'Read community guidelines',
    href: '/guidelines',
  },
  {
    category: 'Getting Started',
    question: 'Is Othrhalff meant only for dating?',
    answer:
      'No. Most students use it for everyday campus connection — finding study partners before exams, gym or hostel buddies, honest campus discussions, and low-pressure conversations.',
    linkLabel: 'Read why swipe apps miss the mark',
    href: '/blog/why-swipe-apps-failed-college-students',
  },
  {
    category: 'Campuses',
    question: 'Which campuses in Raipur, Bhilai, and Chhattisgarh have pages?',
    answer:
      'Dedicated campus hubs and confession boards cover NIT Raipur, Amity University Raipur, IIT Bhilai, IIIT Naya Raipur, IIM Raipur, HNLU Raipur, AIIMS Raipur, PRSU, BIT Durg, CSVTU Bhilai, GGU Bilaspur, Kalinga University, ITM Raipur, MATS University, SSIPMT, and OPJU.',
    linkLabel: 'Read the Chhattisgarh campus guide',
    href: '/blog/chhattisgarh-college-guide-nit-raipur-amity-iit-bhilai',
  },
  {
    category: 'Campuses',
    question: 'Are other Indian and international universities listed?',
    answer:
      'Yes. Beyond Chhattisgarh, the directory covers universities across Delhi NCR, Mumbai, Bengaluru, Pune, Chennai, Hyderabad, Odisha, Punjab, plus campuses in the US, UK, Canada, Australia, Pakistan, Bangladesh, Sri Lanka, Nepal, and the UAE.',
    linkLabel: 'Browse the full directory',
    href: '/campus',
  },
  {
    category: 'Campuses',
    question: 'What if my college does not have a hub yet?',
    answer:
      'You can still participate in the global confessions feed and personality guides right away, and send us your university name through the contact page so we can add a dedicated hub.',
    linkLabel: 'Request your campus',
    href: '/contact',
  },
  {
    category: 'Confessions',
    question: 'How do anonymous campus confessions work?',
    answer:
      'Posts on the confessions feed and campus tea boards do not show your public profile name or avatar. Reporting tools and published guidelines help keep threads free from harassment, private names, or doxxing.',
    linkLabel: 'Browse campus tea boards',
    href: '/tea',
  },
  {
    category: 'Confessions',
    question: 'Why are some campus tea boards empty?',
    answer:
      'We keep boards honest. If nobody has posted under a specific university tag yet, that board shows an empty state rather than filling the page with unrelated posts from another college.',
    linkLabel: 'Open global confessions',
    href: '/confessions',
  },
  {
    category: 'Confessions',
    question: 'What should I avoid posting anonymously?',
    answer:
      'Share campus thoughts, humor, advice, and exam vents freely — just leave out private students’ full names, phone numbers, room numbers, threats, or anything meant to target a real person.',
    linkLabel: 'Read the confessions safety guide',
    href: '/blog/anonymous-college-confessions-india-guide',
  },
  {
    category: 'Alternatives',
    question: 'How does Othrhalff compare to Omegle, OmeTV, Azar, or Monkey?',
    answer:
      'Unlike unmoderated random video roulette sites, Othrhalff centers on account sign-in, campus-organized context, reporting tools, and longer-term conversations rather than fleeting 15-second stranger skips.',
    linkLabel: 'Compare random video alternatives',
    href: '/vs/omegle',
  },
  {
    category: 'Alternatives',
    question: 'How does it differ from Yik Yak, Fizz, Jodel, or Whisper?',
    answer:
      'It runs directly in any web browser across Indian and global universities without GPS-only mixing or US-only waitlists, pairing campus confession boards with optional peer discovery and personality guides.',
    linkLabel: 'Compare Yik Yak & Fizz',
    href: '/vs/yikyak',
  },
  {
    category: 'Alternatives',
    question: 'How can I find my own personality archetype first?',
    answer:
      'Take the free 12-question campus archetype radar. It needs no account, explains all 16 informal personality profiles in plain language, and links to canonical compatibility guides.',
    linkLabel: 'Try the campus personality quiz',
    href: '/vibe',
  },
];

const CATEGORIES = ['All', 'Getting Started', 'Campuses', 'Confessions', 'Alternatives'] as const;

const CAMPUS_SHORTCUTS = [
  { label: 'NIT Raipur', href: '/campus/nit-raipur' },
  { label: 'Amity Raipur', href: '/campus/amity-raipur' },
  { label: 'IIT Bhilai', href: '/campus/iit-bhilai' },
  { label: 'IIIT Naya Raipur', href: '/campus/iiit-naya-raipur' },
  { label: 'Delhi University', href: '/campus/delhi-university' },
  { label: 'IIT Bombay', href: '/campus/iit-bombay' },
  { label: 'Christ University', href: '/campus/christ-university' },
  { label: 'VIT Vellore', href: '/campus/vit-vellore' },
  { label: 'NYU', href: '/campus/nyu' },
  { label: 'UCL', href: '/campus/ucl' },
  { label: 'U of T', href: '/campus/uoft' },
  { label: 'USYD', href: '/campus/usyd' },
];

export const RedditHub: React.FC = () => {
  const [active, setActive] = useState<(typeof CATEGORIES)[number]>('All');

  const visibleItems =
    active === 'All' ? QA_ITEMS : QA_ITEMS.filter((item) => item.category === active);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0c0c10] font-sans text-[#faf9fc] selection:bg-[#ffbbd7] selection:text-[#151017]">
      <style
        dangerouslySetInnerHTML={{
          __html: `.font-geist { font-family: Geist, Inter, system-ui, sans-serif; } .qa-serif { font-family: Georgia, serif; font-style: italic; font-weight: 400; }`,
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
            <Link href="/campus" className="transition-colors hover:text-white">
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

      <main className="relative z-10 mx-auto max-w-5xl px-5 pt-14 pb-24 sm:px-8 sm:pt-20">
        {/* Honest Editorial Hero */}
        <section className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1 text-[11px] font-medium text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff94bc]" aria-hidden="true" />
            Straight answers, no hype
          </p>

          <h1 className="font-geist mt-5 text-[clamp(40px,5.6vw,68px)] font-semibold leading-[1.03] tracking-[-0.055em] text-white">
            Student Q&amp;A &amp;{' '}
            <span className="qa-serif text-[#ffbbd7]">common questions.</span>
          </h1>

          <p className="mt-5 text-[16px] leading-[1.72] text-[#c3bfc9]">
            Plain-language answers to the questions college students commonly ask on Reddit, campus
            forums, and group chats about how Othrhalff works, what stays anonymous, and where it
            fits next to other apps.
          </p>

          <div className="mt-6 inline-flex items-start gap-2.5 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3 text-xs leading-relaxed text-zinc-400">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#ff94bc]" aria-hidden="true" />
            <span>
              We are still growing, so we keep this page modest and direct — no fabricated reviews
              or inflated user counts, just how the site actually works today.
            </span>
          </div>
        </section>

        {/* Category Filter Pills */}
        <section className="mt-12 border-t border-white/[0.08] pt-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => {
              const isActive = active === category;
              const count =
                category === 'All'
                  ? QA_ITEMS.length
                  : QA_ITEMS.filter((q) => q.category === category).length;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActive(category)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'border-white bg-white text-zinc-950'
                      : 'border-white/[0.09] bg-white/[0.03] text-zinc-300 hover:border-white/[0.2] hover:text-white'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`font-mono text-[10px] ${
                      isActive ? 'text-zinc-600' : 'text-zinc-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Visible Hairline FAQ Accordion */}
          <div className="mt-6 divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-white/[0.025]">
            {visibleItems.map((item) => (
              <details key={item.question} className="group px-6 py-5" open={active !== 'All'}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                  <div className="min-w-0">
                    <span className="mb-1 block text-[11px] font-medium text-[#ff94bc]">
                      {item.category}
                    </span>
                    <span className="text-[16px] font-medium leading-snug text-white">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    size={16}
                    className="shrink-0 text-zinc-500 transition-transform duration-200 group-open:rotate-180 group-open:text-[#ff94bc]"
                    aria-hidden="true"
                  />
                </summary>
                <div className="mt-3.5 space-y-3 text-sm leading-[1.75] text-zinc-400">
                  <p>{item.answer}</p>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ffbbd7] transition-colors hover:text-white"
                  >
                    <span>{item.linkLabel}</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* Quick Paths */}
        <section className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            href="/campus"
            className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 transition-all hover:border-white/[0.16] hover:bg-white/[0.05]"
          >
            <Compass size={18} className="text-[#ff94bc]" aria-hidden="true" />
            <h2 className="mt-4 text-base font-semibold text-white group-hover:text-[#ffbbd7]">
              Campus directory
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
              Browse 120 university pages organized by country and city.
            </p>
          </Link>
          <Link
            href="/tea"
            className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 transition-all hover:border-white/[0.16] hover:bg-white/[0.05]"
          >
            <MessageCircle size={18} className="text-[#ff94bc]" aria-hidden="true" />
            <h2 className="mt-4 text-base font-semibold text-white group-hover:text-[#ffbbd7]">
              Confession boards
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
              Read campus-specific anonymous threads or browse the global feed.
            </p>
          </Link>
          <Link
            href="/vibe"
            className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 transition-all hover:border-white/[0.16] hover:bg-white/[0.05]"
          >
            <Sparkles size={18} className="text-[#ff94bc]" aria-hidden="true" />
            <h2 className="mt-4 text-base font-semibold text-white group-hover:text-[#ffbbd7]">
              Archetype quiz
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
              Twelve campus questions, no sign-in required.
            </p>
          </Link>
        </section>

        {/* Frequently Asked About Campuses */}
        <section className="mt-16 border-t border-white/[0.08] pt-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-zinc-400">
              Popular campus shortcuts
            </h2>
            <Link
              href="/campus"
              className="text-xs font-medium text-[#ffbbd7] transition-colors hover:text-white"
            >
              See all 120 campuses
            </Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {CAMPUS_SHORTCUTS.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="rounded-full border border-white/[0.09] bg-white/[0.03] px-3.5 py-1.5 text-xs text-zinc-300 transition-colors hover:border-[#ff94bc]/50 hover:text-white"
              >
                {c.label}
              </Link>
            ))}
          </div>
        </section>

        {/* Calm Bottom CTA */}
        <section className="mt-16 rounded-3xl border border-white/[0.09] bg-gradient-to-br from-white/[0.045] to-white/[0.015] p-8 text-center sm:p-10">
          <h2 className="font-geist text-2xl font-semibold tracking-[-0.03em] text-white">
            Have a question we didn&apos;t cover?
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-zinc-400">
            Reach out directly for feedback, campus requests, or safety reports — or read our
            honest app comparisons.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-[#fff2f7] px-6 py-3 text-sm font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
            >
              <span>Contact us</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link
              href="/vs"
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.04] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/[0.09]"
            >
              Compare 12 apps
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default RedditHub;
