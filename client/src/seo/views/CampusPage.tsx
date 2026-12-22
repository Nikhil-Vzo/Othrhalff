'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  ChevronDown,
  Ghost,
  Globe,
  MapPin,
  MessageCircle,
  Sparkles,
  Users,
} from 'lucide-react';
import { campusList, type CampusData } from '../data/campuses';
import { getCampusEditorialCopy } from '../data/campusCopy';
import { Footer } from '../../components/Footer';

export { campusList };
export type { CampusData };

const HIGHLIGHT_ICONS = {
  message: MessageCircle,
  users: Users,
  sparkles: Sparkles,
};

export const CampusPage: React.FC<{ campusSlug?: string }> = ({ campusSlug }) => {
  const slug = campusSlug || 'delhi-university';
  const campus = campusList.find((c) => c.slug === slug) || campusList[0];
  const copy = getCampusEditorialCopy(campus);
  const sameCountry = campusList
    .filter((c) => c.country === campus.country && c.slug !== campus.slug)
    .slice(0, 12);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0c0c10] font-sans text-[#faf9fc] selection:bg-[#ffbbd7] selection:text-[#151017]">
      <style
        dangerouslySetInnerHTML={{
          __html: `.font-geist { font-family: Geist, Inter, system-ui, sans-serif; } .campus-serif { font-family: Georgia, serif; font-style: italic; font-weight: 400; }`,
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
          style={{ background: 'rgba(124, 58, 237, 0.08)' }}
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
              href="/campus"
              className="hidden items-center gap-1.5 truncate text-[13px] font-medium text-zinc-400 transition-colors hover:text-white sm:inline-flex"
            >
              <ArrowLeft size={13} aria-hidden="true" />
              <span>All campuses</span>
            </Link>
          </div>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 text-[13px] font-medium text-zinc-400 md:flex"
          >
            <Link href={`/tea/${campus.slug}`} className="transition-colors hover:text-white">
              {campus.shortName} Tea
            </Link>
            <Link href="/vibe" className="transition-colors hover:text-white">
              Personality quiz
            </Link>
            <Link href="/blog" className="transition-colors hover:text-white">
              Blog
            </Link>
          </nav>

          <Link
            href="/login"
            className="inline-flex shrink-0 items-center rounded-full bg-[#fff2f7] px-4 py-2 text-xs font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
          >
            Join {campus.shortName}
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pt-10 pb-24 sm:px-8 sm:pt-16">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-500"
        >
          <Link href="/" className="transition-colors hover:text-zinc-300">
            Home
          </Link>
          <span>/</span>
          <Link href="/campus" className="transition-colors hover:text-zinc-300">
            Campuses
          </Link>
          <span>/</span>
          <span className="text-[#ffbbd7]">{campus.shortName}</span>
        </nav>

        {/* 2-Column Editorial Split Hero */}
        <section className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1 text-[11px] font-medium text-zinc-300">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff94bc]" aria-hidden="true" />
              {copy.eyebrow}
            </p>

            <h1 className="font-geist mt-5 text-[clamp(40px,5.6vw,70px)] font-semibold leading-[1.03] tracking-[-0.055em] text-white">
              {copy.headlineLead}{' '}
              <span className="campus-serif block text-[#ffbbd7]">{copy.headlineAccent}</span>
            </h1>

            <p className="mt-5 max-w-xl text-[18px] leading-[1.55] text-white/90">
              {copy.tagline}
            </p>

            <p className="mt-4 max-w-xl text-[15px] leading-[1.75] text-[#c3bfc9]">
              {copy.subline}
            </p>
            <p className="mt-3 max-w-xl text-[14px] leading-[1.75] text-zinc-400">
              {copy.campusContext}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-[#fff2f7] px-6 py-3 text-sm font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
              >
                <span>Join {campus.shortName}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link
                href={`/tea/${campus.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.04] px-5 py-3 text-sm font-medium text-zinc-200 transition-colors hover:border-[#ff94bc]/50 hover:text-[#ffbbd7]"
              >
                <MessageCircle size={15} aria-hidden="true" />
                <span>Read {campus.shortName} Tea</span>
              </Link>
            </div>
          </div>

          {/* Right Luma-Style Snapshot Card */}
          <aside className="rounded-3xl border border-white/[0.1] bg-gradient-to-b from-white/[0.055] to-white/[0.02] p-6 backdrop-blur-2xl">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400">
                Campus snapshot
              </span>
              <span className="rounded-full border border-[#ff94bc]/30 bg-[#ff94bc]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#ffbbd7]">
                {campus.shortName}
              </span>
            </div>

            <div className="mt-5 divide-y divide-white/[0.07] text-sm">
              <div className="flex items-center justify-between gap-3 py-3">
                <span className="flex items-center gap-2 text-zinc-400">
                  <MapPin size={14} aria-hidden="true" /> Location
                </span>
                <span className="text-right font-medium text-white">{campus.location}</span>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <span className="flex items-center gap-2 text-zinc-400">
                  <Users size={14} aria-hidden="true" /> Campus size
                </span>
                <span className="font-medium text-white">{campus.studentsCount}</span>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <span className="flex items-center gap-2 text-zinc-400">
                  <BadgeCheck size={14} aria-hidden="true" /> Type
                </span>
                <span className="font-medium text-white">{campus.type} University</span>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <span className="flex items-center gap-2 text-zinc-400">
                  <Globe size={14} aria-hidden="true" /> Access
                </span>
                <span className="font-medium text-white">Google or Magic Link</span>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <Link
                href="/login"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#fff2f7] px-5 py-3 text-sm font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
              >
                <span>Get started free</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link
                href="/vibe"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.03] px-5 py-2.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.07] hover:text-white"
              >
                <span>Find your campus archetype</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </section>

        {/* 3 Highlights */}
        <section className="mt-16 border-t border-white/[0.08] pt-12">
          <h2 className="font-geist text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
            What happens inside {campus.shortName}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
            Designed for genuine college life around {campus.location} — calm, honest, and easy to
            jump into from any phone or laptop.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {copy.highlights.map(({ title, detail, icon }) => {
              const Icon = HIGHLIGHT_ICONS[icon];
              return (
                <article
                  key={title}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 transition-colors hover:border-white/[0.16] hover:bg-white/[0.045]"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.05] text-[#ff94bc]">
                    <Icon size={18} aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{detail}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Campus Spots & Topics */}
        <section className="mt-16 border-t border-white/[0.08] pt-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-geist text-2xl font-semibold tracking-[-0.03em] text-white">
                Popular {campus.shortName} spots &amp; topics
              </h2>
              <p className="mt-2 text-sm text-zinc-400">
                Places and themes students talk about most on {campus.shortName}.
              </p>
            </div>
            <Link
              href={`/tea/${campus.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ffbbd7] transition-colors hover:text-white"
            >
              <span>Open {campus.shortName} confession board</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            {campus.popularTopics.map((topic) => (
              <Link
                key={topic}
                href={`/tea/${campus.slug}`}
                className="rounded-full border border-white/[0.1] bg-white/[0.035] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-[#ff94bc]/50 hover:text-white"
              >
                {topic}
              </Link>
            ))}
          </div>
        </section>

        {/* Campus FAQ Accordion */}
        <section className="mt-16 border-t border-white/[0.08] pt-12">
          <h2 className="font-geist text-2xl font-semibold tracking-[-0.03em] text-white">
            Frequently asked about {campus.shortName}
          </h2>

          <div className="mt-6 divide-y divide-white/[0.07] rounded-2xl border border-white/[0.08] bg-white/[0.025]">
            {copy.faqs.map((faq) => (
              <details key={faq.question} className="group px-6 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-white">
                  <span>{faq.question}</span>
                  <ChevronDown
                    size={16}
                    className="shrink-0 text-zinc-500 transition-transform duration-200 group-open:rotate-180 group-open:text-[#ff94bc]"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Related Guides & Helpful Links Row */}
        <section className="mt-16 border-t border-white/[0.08] pt-12">
          <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-zinc-400">
            Guides for {campus.shortName} students
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {copy.relatedGuides.map((g) => (
              <Link
                key={g.href}
                href={g.href}
                className="group rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 transition-all hover:border-white/[0.16] hover:bg-white/[0.05]"
              >
                <span className="text-[11px] font-medium text-[#ff94bc]">{g.label}</span>
                <p className="mt-1.5 text-sm font-semibold text-white group-hover:text-[#ffbbd7]">
                  {g.title}
                </p>
              </Link>
            ))}
          </div>

          <h2 className="mt-10 text-[12px] font-medium uppercase tracking-[0.14em] text-zinc-400">
            Explore more
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
            <Link
              href="/vibe"
              className="group rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 transition-all hover:border-white/[0.16] hover:bg-white/[0.05]"
            >
              <span className="text-[11px] font-medium text-[#ff94bc]">12-Question Quiz</span>
              <p className="mt-1.5 text-sm font-semibold text-white group-hover:text-[#ffbbd7]">
                Find your campus archetype
              </p>
            </Link>
            <Link
              href="/compatibility"
              className="group rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 transition-all hover:border-white/[0.16] hover:bg-white/[0.05]"
            >
              <span className="text-[11px] font-medium text-[#ff94bc]">136 Pairings</span>
              <p className="mt-1.5 text-sm font-semibold text-white group-hover:text-[#ffbbd7]">
                Personality compatibility guide
              </p>
            </Link>
            <Link
              href="/vs"
              className="group rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 transition-all hover:border-white/[0.16] hover:bg-white/[0.05]"
            >
              <span className="text-[11px] font-medium text-[#ff94bc]">Compare</span>
              <p className="mt-1.5 text-sm font-semibold text-white group-hover:text-[#ffbbd7]">
                Compare 12 student apps
              </p>
            </Link>
            <Link
              href="/how-verification-works"
              className="group rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 transition-all hover:border-white/[0.16] hover:bg-white/[0.05]"
            >
              <span className="text-[11px] font-medium text-[#ff94bc]">Trust &amp; Sign-In</span>
              <p className="mt-1.5 text-sm font-semibold text-white group-hover:text-[#ffbbd7]">
                How verification &amp; privacy work
              </p>
            </Link>
          </div>
        </section>

        {/* Nearby / Same-Country Campuses & Tea Boards */}
        {sameCountry.length > 0 && (
          <section className="mt-16 border-t border-white/[0.08] pt-12">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-zinc-400">
                More campuses in {campus.country}
              </h2>
              <div className="flex items-center gap-4 text-xs font-medium text-[#ffbbd7]">
                <Link href="/campus" className="transition-colors hover:text-white">
                  All {campusList.length} campuses
                </Link>
                <Link href="/tea" className="transition-colors hover:text-white">
                  All tea boards
                </Link>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {sameCountry.map((c) => (
                <Link
                  key={c.slug}
                  href={`/campus/${c.slug}`}
                  className="rounded-full border border-white/[0.09] bg-white/[0.03] px-3.5 py-1.5 text-xs text-zinc-300 transition-colors hover:border-[#ff94bc]/50 hover:text-white"
                >
                  {c.shortName}
                </Link>
              ))}
              {sameCountry.slice(0, 6).map((c) => (
                <Link
                  key={`tea-${c.slug}`}
                  href={`/tea/${c.slug}`}
                  className="rounded-full border border-[#ff94bc]/20 bg-[#ff94bc]/[0.06] px-3.5 py-1.5 text-xs text-[#ffbbd7] transition-colors hover:border-[#ff94bc]/50 hover:text-white"
                >
                  {c.shortName} Tea
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default CampusPage;
