"use client";
import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Ghost,
  ArrowRight,
  ArrowUpRight,
  Clock,
  Calendar,
  User,
  Search,
  X,
  Menu,
  RotateCcw,
  Instagram,
  Linkedin,
  Github,
} from 'lucide-react';
import type { BlogPost } from '../data/blogPosts';
import { Footer } from '../components/Footer';

const CATEGORIES = ['All', 'Personality', 'Campus Culture', 'Guides', 'Mental Health', 'Product'] as const;

const NAV_LINKS = [
  { label: 'Personality quiz', href: '/vibe' },
  { label: 'Confessions', href: '/confessions' },
  { label: 'Campuses', href: '/campus' },
  { label: 'Compare', href: '/vs' },
];

const CORE_DEVS = [
  {
    name: 'Nikhil Yadav',
    role: 'Developer',
    ig: 'https://www.instagram.com/nikhil_on_clouds?igsh=MTVscTYwd3VtbzlhZw==',
    linkedin: 'https://www.linkedin.com/in/nikhil1yadav/',
    github: 'https://github.com/Nikhil-Vzo',
  },
  {
    name: 'Avneesh Kumar Jha',
    role: 'Developer',
    ig: 'https://www.instagram.com/its_avneesh_15?igsh=bjJuOWFoM2hidzZ0',
    linkedin:
      'https://www.linkedin.com/in/avneesh-kumar-jha-443034319?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    github: 'https://github.com/techninja15',
  },
];

const CORE_TEAM = [
  {
    name: 'Ashutosh Sahu',
    role: 'Growth & Strategy',
    ig: 'https://www.instagram.com/_ashutosh.__.sahu_?igsh=dXIxdHhhcGo5N2N4',
    linkedin: 'https://www.linkedin.com/in/ashutoshsahu-/',
  },
  {
    name: 'Tushar Shendey',
    role: 'Operations & Community',
    ig: 'https://www.instagram.com/tusharr.30_?igsh=YWVqMHo2NWt2bTBh',
    linkedin: 'https://www.linkedin.com/in/tushar-shendey-099a7334a/',
  },
  {
    name: 'Shreyy Sharma',
    role: 'Growth & Marketing',
    ig: 'https://www.instagram.com/hazelxcappuccino?igsh=MTg4M3JrbGM1N3U3Nw==',
    linkedin: '',
  },
];

type Preview = Omit<BlogPost, 'content' | 'faqs'>;

function getSortedPosts(posts: Preview[]): Preview[] {
  return [...posts].sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
}

const PORTRAIT_MOCKUPS = new Set([
  '/blog/home-screen.webp',
  '/blog/confessions.webp',
  '/mockups/phone-discover.webp',
  '/mockups/phone-confession.webp',
  '/mockups/phone-glimpse-feed.webp',
  '/mockups/phone-chat-messages.webp',
]);

const CONTAIN_NON_PORTRAIT = new Set([
  '/halftone_connecting_hands.webp',
  '/chat_thread_mockup.webp',
]);

function getCoverMode(src: string): 'portrait' | 'contain' | 'cover' {
  if (PORTRAIT_MOCKUPS.has(src) || src.startsWith('/mockups/')) return 'portrait';
  if (CONTAIN_NON_PORTRAIT.has(src)) return 'contain';
  return 'cover';
}

const ArticleCover: React.FC<{
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  featured?: boolean;
}> = ({ src, alt, className = '', priority = false, featured = false }) => {
  const mode = getCoverMode(src);

  if (mode === 'portrait') {
    return (
      <div
        className={`flex items-center justify-center bg-transparent ${
          featured ? 'py-4 sm:py-6' : 'h-44 sm:h-48 py-3 px-4'
        } ${className}`}
      >
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          className={`${
            featured ? 'h-[240px] sm:h-[280px]' : 'max-h-full'
          } w-auto max-w-full object-contain drop-shadow-[0_16px_32px_rgba(0,0,0,0.5)] transition-transform duration-500 ease-out group-hover:scale-[1.035]`}
        />
      </div>
    );
  }

  if (mode === 'contain') {
    return (
      <div
        className={`flex items-center justify-center bg-transparent ${
          featured ? 'py-4 sm:py-6 px-4' : 'h-44 sm:h-48 py-3 px-4'
        } ${className}`}
      >
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          className={`${
            featured ? 'max-h-[240px] sm:max-h-[280px] rounded-xl' : 'max-h-full rounded-lg'
          } w-auto max-w-full object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
        />
      </div>
    );
  }

  return (
    <div className={`relative aspect-[1200/630] w-full overflow-hidden rounded-xl bg-[#0f0f13] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/35 via-transparent to-transparent" />
    </div>
  );
};

export const Blog: React.FC<{ posts: Preview[] }> = ({ posts }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  const orderedPosts = useMemo(() => getSortedPosts(posts), [posts]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: orderedPosts.length };
    for (const post of orderedPosts) {
      counts[post.category] = (counts[post.category] || 0) + 1;
    }
    return counts;
  }, [orderedPosts]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredPosts = useMemo(() => {
    return orderedPosts.filter((post) => {
      const matchesCategory =
        selectedCategory === 'All' || post.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        post.title,
        post.excerpt,
        post.category,
        post.metaDescription,
        ...post.keywords,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [orderedPosts, selectedCategory, normalizedQuery]);

  const showFeaturedSpotlight = selectedCategory === 'All' && !normalizedQuery;
  const featuredPost = showFeaturedSpotlight ? orderedPosts[0] : null;
  const gridPosts = showFeaturedSpotlight ? filteredPosts.slice(1) : filteredPosts;

  const resetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#09090B] font-sans text-zinc-100 antialiased selection:bg-white selection:text-zinc-950">
      <style>{`
        .font-geist { font-family: Geist, ui-sans-serif, system-ui, sans-serif; }
      `}</style>

      {/* Soft Luma-style organic ambient mesh orbs */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -left-32 -top-28 h-[34rem] w-[34rem] rounded-full blur-[130px]"
          style={{ background: 'rgba(244, 93, 155, 0.12)' }}
        />
        <div
          className="absolute -right-28 top-16 h-[32rem] w-[32rem] rounded-full blur-[140px]"
          style={{ background: 'rgba(124, 58, 237, 0.10)' }}
        />
        <div
          className="absolute bottom-[-10rem] left-1/2 h-[28rem] w-[42rem] -translate-x-1/2 rounded-full blur-[150px]"
          style={{ background: 'rgba(79, 70, 229, 0.06)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#09090B]/35 to-[#07070A]" />
      </div>

      {/* Ultra-clean minimal sticky header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#09090B]/70 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link href="/" className="group flex items-center gap-2 text-white">
            <Ghost className="h-[18px] w-[18px] text-[#F45D9B] transition-transform duration-300 group-hover:scale-105" />
            <span className="font-geist text-[15px] font-semibold tracking-tight text-white">
              OthrHalff
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[13px] font-medium text-zinc-400 transition-colors hover:text-zinc-100"
              >
                {item.label}
              </Link>
            ))}
            <span className="text-[13px] font-medium text-white">Blog</span>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              Get Started
            </Link>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileMenuOpen}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white md:hidden"
            >
              {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-white/[0.06] bg-[#09090B]/95 px-5 py-3 backdrop-blur-2xl md:hidden"
          >
            <div className="flex flex-col">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between border-b border-white/[0.05] py-3 text-sm font-medium text-zinc-300 last:border-b-0 hover:text-white"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-zinc-500" />
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        {/* 1. AIRY EDITORIAL HERO */}
        <section className="mx-auto max-w-3xl pb-12 pt-14 text-center sm:pb-16 sm:pt-24">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.05] px-3.5 py-1 text-[11px] font-medium tracking-wide text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F45D9B]" />
            <span>OthrHalff Journal</span>
          </div>

          <h1 className="font-geist text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-white sm:text-6xl">
            College friends, campus stories and app guides
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-[17px]">
            Find a study partner, browse student stories or compare <Link href="/vs/yikyak" className="underline underline-offset-4 text-pink-300">Yik Yak and OthrHalff</Link> before joining a campus board.
          </p>

          <p className="mt-6 text-xs font-medium text-zinc-500 tabular-nums">
            {orderedPosts.length} published guides · {CATEGORIES.length - 1} topics · <a className="underline" href="/blog/feed.xml">RSS feed</a>
          </p>
        </section>

        {/* 2. LUMA-STYLE SEGMENTED CONTROLS BAR */}
        <section className="mb-10 flex flex-col gap-3 rounded-3xl border border-white/[0.07] bg-white/[0.025] p-2.5 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:rounded-full sm:p-2">
          <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Filter articles by category">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              const count = categoryCounts[cat] || 0;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(cat)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-white text-zinc-950'
                      : 'text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`text-[11px] tabular-nums ${
                      isActive ? 'text-zinc-500' : 'text-zinc-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64 lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guides..."
              aria-label="Search blog articles"
              className="w-full rounded-full border border-white/[0.08] bg-white/[0.04] py-2 pl-9 pr-9 text-xs text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-white/20 focus:bg-white/[0.06] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </section>

        {/* 3. FEATURED ARTICLE CARD (Luma event-card split feel) */}
        {featuredPost && (
          <section className="mb-14 sm:mb-16">
            <Link
              href={`/blog/${featuredPost.slug}`}
              className="group grid grid-cols-1 gap-4 rounded-3xl border border-white/[0.08] bg-white/[0.03] p-3 transition-all duration-300 hover:border-white/[0.15] hover:bg-white/[0.045] sm:p-4 lg:grid-cols-12 lg:gap-6"
            >
              <ArticleCover
                src={featuredPost.featuredImage}
                alt={featuredPost.title}
                priority
                featured
                className="self-center lg:col-span-6"
              />

              <div className="flex flex-col justify-between px-2 py-2 sm:px-3 lg:col-span-6 lg:py-3 lg:pr-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
                    <span className="rounded-full border border-white/[0.09] bg-white/[0.06] px-2.5 py-0.5 text-zinc-200">
                      Featured
                    </span>
                    <span className="text-zinc-400">{featuredPost.category}</span>
                  </div>

                  <h2 className="font-geist mt-4 text-2xl font-semibold leading-[1.15] tracking-[-0.03em] text-white sm:text-[2rem]">
                    {featuredPost.title}
                  </h2>

                  <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-[15px]">
                    {featuredPost.excerpt}
                  </p>
                </div>

                <div className="mt-6">
                  <div className="divide-y divide-white/[0.06] border-t border-white/[0.06] text-xs text-zinc-400">
                    <div className="flex items-center gap-2.5 py-2.5">
                      <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                      <time dateTime={featuredPost.publishedDate} className="tabular-nums">
                        {featuredPost.publishedDate}
                      </time>
                    </div>
                    <div className="flex items-center gap-2.5 py-2.5">
                      <Clock className="h-3.5 w-3.5 text-zinc-500" />
                      <span>{featuredPost.readTime}</span>
                    </div>
                    <div className="flex items-center gap-2.5 py-2.5">
                      <User className="h-3.5 w-3.5 text-zinc-500" />
                      <span className="text-zinc-300">{featuredPost.author.name}</span>
                    </div>
                  </div>

                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                    <span>Read article</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </div>
              </div>
            </Link>
          </section>
        )}

        {/* 4. EDITORIAL ARTICLE GRID */}
        <section className="mb-20">
          <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-white/[0.06] pb-4">
            <h2 className="font-geist text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">
              {normalizedQuery
                ? 'Search results'
                : selectedCategory === 'All'
                ? 'All guides'
                : selectedCategory}
            </h2>
            <span className="text-xs text-zinc-500 tabular-nums">
              {filteredPosts.length} {filteredPosts.length === 1 ? 'article' : 'articles'}
            </span>
          </div>

          {gridPosts.length === 0 ? (
            <div className="rounded-3xl border border-white/[0.07] bg-white/[0.025] px-6 py-16 text-center">
              <Search className="mx-auto h-6 w-6 text-zinc-500" />
              <h3 className="font-geist mt-4 text-lg font-semibold text-white">
                No matching guides
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-zinc-400">
                Try searching for &ldquo;Raipur&rdquo;, &ldquo;Omegle&rdquo;, &ldquo;confessions&rdquo;, or &ldquo;burnout&rdquo;, or reset filters to browse all articles.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {gridPosts.map((post) => (
                <Link
                  key={post.slug}
                  prefetch={false} href={`/blog/${post.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.025] transition-all duration-300 hover:border-white/[0.14] hover:bg-white/[0.05]"
                >
                  <div className="px-3 pt-3">
                    <ArticleCover
                      src={post.featuredImage}
                      alt={post.title}
                      className="w-full"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500">
                        {post.category}
                      </span>

                      <h3 className="font-geist mt-2 line-clamp-2 text-[17px] font-semibold leading-snug tracking-[-0.015em] text-zinc-100 transition-colors group-hover:text-white">
                        {post.title}
                      </h3>

                      <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-zinc-400">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-3.5 text-xs text-zinc-500">
                      <div className="flex items-center gap-2 tabular-nums">
                        <time dateTime={post.publishedDate}>{post.publishedDate}</time>
                        <span aria-hidden="true">·</span>
                        <span>{post.readTime}</span>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* 5. CALM HAIRLINE CTA PANEL */}
        <section className="mb-16 rounded-3xl border border-white/[0.08] bg-white/[0.03] p-8 backdrop-blur-xl sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="font-geist text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
                Explore the rest of OthrHalff
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400 sm:text-[15px]">
                Browse 95 university hubs, compare safer alternatives to random chat apps, or read candid campus walls—and sign in with Google or an email magic link when you are ready.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
              >
                <span>Join free</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/campus"
                className="rounded-full border border-white/[0.1] bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.18] hover:bg-white/[0.07]"
              >
                Campuses
              </Link>
              <Link
                href="/vs"
                className="rounded-full border border-white/[0.1] bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.18] hover:bg-white/[0.07]"
              >
                Compare apps
              </Link>
              <Link
                href="/confessions"
                className="rounded-full border border-white/[0.1] bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.18] hover:bg-white/[0.07]"
              >
                Confessions
              </Link>
            </div>
          </div>
        </section>

        {/* 6. TEAM CREDITS */}
        <section className="mb-12 rounded-3xl border border-white/[0.07] bg-white/[0.02] p-7 sm:p-10">
          <div className="mb-8 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-geist text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">
                The team behind the journal
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Students and builders working on calmer campus communities.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {CORE_DEVS.map((dev) => (
              <div
                key={dev.name}
                className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-white/[0.12] hover:bg-white/[0.04]"
              >
                <div>
                  <h3 className="font-geist text-base font-semibold text-white">{dev.name}</h3>
                  <p className="mt-0.5 text-xs text-zinc-400">{dev.role}</p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={dev.ig}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${dev.name} on Instagram`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition-colors hover:border-white/[0.18] hover:text-white"
                  >
                    <Instagram className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={dev.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${dev.name} on LinkedIn`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition-colors hover:border-white/[0.18] hover:text-white"
                  >
                    <Linkedin className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={dev.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${dev.name} on GitHub`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition-colors hover:border-white/[0.18] hover:text-white"
                  >
                    <Github className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_TEAM.map((member) => (
              <div
                key={member.name}
                className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-white/[0.12] hover:bg-white/[0.04]"
              >
                <div>
                  <h3 className="font-geist text-sm font-semibold text-white">{member.name}</h3>
                  <p className="mt-0.5 text-xs text-zinc-400">{member.role}</p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={member.ig}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} on Instagram`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition-colors hover:border-white/[0.18] hover:text-white"
                  >
                    <Instagram className="h-3.5 w-3.5" />
                  </a>
                  {member.linkedin && (
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} on LinkedIn`}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition-colors hover:border-white/[0.18] hover:text-white"
                    >
                      <Linkedin className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
