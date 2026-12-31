'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  Ghost,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CompatibilityPair, personalityTypes } from '../data/personalityTypes';
import { compatibilitySlug } from '../compatibility';
import { Footer } from '../../components/Footer';

function getTierBadgeClasses(tier: CompatibilityPair['chemistryTier']) {
  switch (tier) {
    case 'Peak Synergy':
      return 'border-[#ff94bc]/35 bg-[#ff94bc]/10 text-[#ffbbd7]';
    case 'Dynamic Chemistry':
      return 'border-violet-400/30 bg-violet-500/10 text-violet-200';
    case 'Complementary Balance':
      return 'border-sky-400/25 bg-sky-500/10 text-sky-200';
    default:
      return 'border-amber-400/25 bg-amber-500/10 text-amber-200';
  }
}

export const CompatibilityView: React.FC<{ pair: CompatibilityPair }> = ({ pair }) => {
  const { typeA, typeB, score, chemistryTier, summary, strengths, communicationTips } = pair;

  const relatedA = personalityTypes
    .filter((t) => t.code !== typeB.code)
    .map((t) => ({
      code: t.code,
      label: t.name.replace(/^The\s+/i, ''),
      slug: compatibilitySlug(typeA.code, t.code),
    }));

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0c0c10] font-sans text-[#faf9fc] selection:bg-[#ffbbd7] selection:text-[#151017]">
      <style
        dangerouslySetInnerHTML={{
          __html: `.font-geist { font-family: Geist, Inter, system-ui, sans-serif; } .compat-serif { font-family: Georgia, serif; font-style: italic; font-weight: 400; }`,
        }}
      />

      {/* Soft organic ambient light pools */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -left-32 -top-24 h-[34rem] w-[38rem] rounded-full blur-[150px]"
          style={{ background: 'rgba(244, 93, 155, 0.12)' }}
        />
        <div
          className="absolute -right-28 top-48 h-[28rem] w-[30rem] rounded-full blur-[155px]"
          style={{ background: 'rgba(124, 58, 237, 0.09)' }}
        />
      </div>

      {/* Minimal Sticky Header */}
      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#0c0c10]/75 backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <Link href="/" className="group flex shrink-0 items-center gap-2">
              <Ghost className="h-5 w-5 text-[#ff94bc] transition-transform duration-300 group-hover:scale-105" />
              <span className="font-geist text-[15px] font-bold tracking-tight text-white">
                Othr<span className="text-zinc-400">Halff</span>
              </span>
            </Link>
            <span className="hidden text-zinc-700 sm:inline">/</span>
            <Link
              href="/compatibility"
              className="hidden items-center gap-1.5 truncate text-[13px] font-medium text-zinc-400 transition-colors hover:text-white sm:inline-flex"
            >
              <ArrowLeft size={13} aria-hidden="true" />
              <span>All pairings</span>
            </Link>
          </div>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 text-[13px] font-medium text-zinc-400 md:flex"
          >
            <Link href="/vibe" className="transition-colors hover:text-white">
              Personality quiz
            </Link>
            <Link href="/campus" className="transition-colors hover:text-white">
              Campuses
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

      <main className="relative z-10 mx-auto max-w-5xl px-5 pt-10 pb-24 sm:px-8 sm:pt-16">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-500"
        >
          <Link href="/" className="transition-colors hover:text-zinc-300">
            Home
          </Link>
          <span>/</span>
          <Link href="/compatibility" className="transition-colors hover:text-zinc-300">
            Compatibility
          </Link>
          <span>/</span>
          <span className="text-[#ffbbd7]">
            {typeA.code} &amp; {typeB.code}
          </span>
        </nav>

        {/* 2-Column Split Hero */}
        <section className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
          <div>
            <div className="mb-5 flex items-center gap-0" aria-hidden="true">
              <img
                src={`/vibe-art/${typeA.code.toLowerCase()}.svg`}
                alt=""
                width={60}
                height={60}
              />
              <img
                src={`/vibe-art/${typeB.code.toLowerCase()}.svg`}
                alt=""
                width={60}
                height={60}
                className="-ml-3"
              />
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-medium ${getTierBadgeClasses(
                chemistryTier
              )}`}
            >
              <Sparkles size={13} aria-hidden="true" />
              {chemistryTier}
            </span>

            <h1 className="font-geist mt-5 text-[clamp(38px,5.4vw,64px)] font-semibold leading-[1.03] tracking-[-0.055em] text-white">
              {typeA.code} &amp; {typeB.code}{' '}
              <span className="compat-serif block text-[#ffbbd7]">compatibility.</span>
            </h1>

            <p className="mt-4 text-lg font-medium text-white/85">
              {typeA.name} &amp; {typeB.name}
            </p>

            <p className="mt-3 max-w-xl text-[15.5px] leading-[1.72] text-[#c3bfc9]">{summary}</p>
          </div>

          {/* Synergy Snapshot Card */}
          <aside className="rounded-3xl border border-white/[0.1] bg-gradient-to-b from-white/[0.055] to-white/[0.02] p-6 backdrop-blur-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400">
              Synergy snapshot
            </p>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-geist text-5xl font-semibold tracking-tight text-white">
                {score}%
              </span>
              <span className="text-xs font-medium text-[#ffbbd7]">{chemistryTier}</span>
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#ff94bc] to-violet-400"
                style={{ width: `${score}%` }}
              />
            </div>

            <div className="mt-5 space-y-2.5">
              <Link
                href={`/login?archetype=${typeA.code}&match=${typeB.code}`}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#fff2f7] px-5 py-3 text-sm font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
              >
                <span>Meet {typeB.code} peers</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link
                href="/vibe"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.03] px-5 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.07] hover:text-white"
              >
                <Compass size={14} aria-hidden="true" />
                <span>Take the campus personality quiz</span>
              </Link>
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-zinc-500">
              This playful score comes from our quiz’s pairing list. It cannot predict whether a relationship will work.
            </p>
          </aside>
        </section>

        {/* Side-by-Side Profiles */}
        <section className="mt-16 grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-12 sm:grid-cols-2">
          {(typeA.code === typeB.code ? [typeA] : [typeA, typeB]).map((t) => (
            <article
              key={t.code}
              className="flex flex-col justify-between rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6"
            >
              <div>
                <div className="flex items-center gap-3.5">
                  <img
                    src={`/vibe-art/${t.code.toLowerCase()}.svg`}
                    alt=""
                    width={48}
                    height={48}
                    className="shrink-0"
                  />
                  <div>
                    <span className="font-mono text-xs font-semibold text-[#ff94bc]">{t.code}</span>
                    <h2 className="text-xl font-semibold text-white">{t.name}</h2>
                  </div>
                </div>

                <p className="mt-4 text-sm italic leading-relaxed text-zinc-300">“{t.tagline}”</p>

                <div className="mt-4 border-t border-white/[0.06] pt-4">
                  <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-500">
                    Communication style
                  </span>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                    {t.communicationStyle}
                  </p>
                </div>
              </div>

              <Link
                href={`/vibe/${t.code.toLowerCase()}`}
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#ffbbd7] transition-colors hover:text-white"
              >
                <span>Read {t.code} campus guide</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </section>

        {/* Strengths & Tips */}
        <section className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-7">
            <div className="flex items-center gap-2 text-[#ffbbd7]">
              <ShieldCheck size={18} aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">How to study together</h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-300">
              {strengths.map((str) => (
                <li key={str} className="flex items-start gap-2.5">
                  <CheckCircle2
                    size={15}
                    className="mt-0.5 shrink-0 text-[#ff94bc]"
                    aria-hidden="true"
                  />
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-7">
            <div className="flex items-center gap-2 text-violet-300">
              <Sparkles size={18} aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">Communication tips</h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-300">
              {communicationTips.map((tip) => (
                <li key={tip} className="flex items-start gap-2.5">
                  <CheckCircle2
                    size={15}
                    className="mt-0.5 shrink-0 text-violet-300"
                    aria-hidden="true"
                  />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Icebreakers */}
        <section className="mt-8 rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-8">
          <div className="flex items-center gap-2 text-[#ffbbd7]">
            <MessageCircle size={18} aria-hidden="true" />
            <h2 className="text-base font-semibold text-white">Campus conversation starters</h2>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5">
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-500">
                For {typeA.code} to ask {typeB.code}
              </span>
              <p className="mt-2 font-serif text-[17px] italic leading-relaxed text-white/90">
                “{typeB.communicationPrompt}”
              </p>
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5">
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-500">
                For {typeB.code} to ask {typeA.code}
              </span>
              <p className="mt-2 font-serif text-[17px] italic leading-relaxed text-white/90">
                “{typeA.code === typeB.code ? 'What do people assume about you that they usually get wrong?' : typeA.communicationPrompt}”
              </p>
            </div>
          </div>
        </section>

        {/* Explore Other Canonical Matches */}
        <section className="mt-14 border-t border-white/[0.08] pt-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-zinc-400">
              More {typeA.code} pairings
            </h2>
            <Link
              href="/compatibility"
              className="text-xs font-medium text-[#ffbbd7] transition-colors hover:text-white"
            >
              Browse all 136 pairings
            </Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {relatedA.map((item) => (
              <Link
                key={item.code}
                href={`/compatibility/${item.slug}`}
                className="rounded-full border border-white/[0.09] bg-white/[0.03] px-3.5 py-1.5 text-xs text-zinc-300 transition-colors hover:border-[#ff94bc]/50 hover:text-white"
              >
                {typeA.code} + {item.code} · {item.label}
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
