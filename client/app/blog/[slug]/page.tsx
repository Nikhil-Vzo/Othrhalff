import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Flame,
  Ghost,
  Layers,
  MessageSquare,
  RefreshCw,
  Scale,
  User,
} from 'lucide-react';
import { personalityTypes } from '../../../src/seo/data/personalityTypes';
import { readingLinks } from '../../../src/data/readingLinks';
import { competitorList } from '../../../src/seo/data/competitors';
import { blogPosts } from '../../../src/data/blogPosts';
import { campusList } from '../../../src/seo/data/campuses';
import { Footer } from '../../../src/components/Footer';

export const dynamicParams = false;

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  return blogPosts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = blogPosts.find((p) => p.slug === params.slug);
  if (!post) return {};

  const url = `https://www.othrhalff.in/blog/${post.slug}`;
  const cleanTitle = post.metaTitle.replace(/\s*\|\s*Othrhalff[^|]*$/i, '').trim();
  const imageUrl = post.featuredImage.startsWith('http')
    ? post.featuredImage
    : `https://www.othrhalff.in${post.featuredImage}`;

  return {
    title: cleanTitle,
    description: post.metaDescription,
    keywords: post.keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: 'article',
      url,
      title: cleanTitle,
      description: post.metaDescription,
      publishedTime: post.publishedDate,
      modifiedTime: post.modifiedDate,
      authors: [post.author.name],
      tags: post.keywords,
      images: [
        {
          url: imageUrl,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: cleanTitle,
      description: post.metaDescription,
      images: [imageUrl],
    },
  };
}

const resourceLabels: Record<string, string> = {
  '/campus': 'the campus directory',
  '/tea': 'college confession boards',
  '/vibe': 'the free personality quiz',
  '/vs': 'student app comparisons',
  '/vs/omegle': 'how OthrHalff compares with Omegle',
  '/blog/how-to-find-study-partners-in-college': 'how to find a study partner',
  '/blog/best-study-partner-by-personality-type': 'finding a study partner by personality type',
  '/blog/dealing-with-hostel-loneliness-and-exam-burnout': 'our guide to hostel loneliness and exam burnout',
  '/blog/how-to-text-your-college-crush-first-message-ideas': '20 first messages for a college crush',
};

function renderFormattedText(text: string): React.ReactNode[] {
  const segments = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|othrhalff\.in\/[a-z0-9/-]+)/g);
  return segments.map((segment, index) => {
    if (segment.startsWith('othrhalff.in/')) {
      const href = segment.slice('othrhalff.in'.length);
      if (resourceLabels[href]) return (
        <Link key={index} href={href} prefetch={false} className="text-pink-300 underline underline-offset-4">
          {resourceLabels[href]}
        </Link>
      );
    }
    if (segment.startsWith('**') && segment.endsWith('**') && segment.length > 4) {
      return (
        <strong key={index} className="font-semibold text-zinc-100">
          {segment.slice(2, -2)}
        </strong>
      );
    }
    if (segment.startsWith('*') && segment.endsWith('*') && segment.length > 2) {
      return (
        <em key={index} className="italic text-zinc-200">
          {segment.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={index}>{segment}</React.Fragment>;
  });
}

function toSectionSlug(heading: string, index: number): string {
  const base = heading
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 48);
  return base ? `section-${base}` : `section-${index}`;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

const PORTRAIT_MOCKUP_IMAGES = new Set([
  '/blog/home-screen.webp',
  '/blog/confessions.webp',
  '/mockups/phone-discover.png',
  '/mockups/phone-confession.png',
  '/mockups/phone-glimpse-feed.png',
  '/mockups/phone-chat-messages.png',
]);

const SQUARE_OR_ULTRAWIDE_IMAGES = new Set([
  '/halftone_connecting_hands.webp',
  '/chat_thread_mockup.webp',
]);

type CoverDisplayMode = 'portrait' | 'square_or_ultrawide' | 'landscape';

function getCoverDisplayMode(src: string): CoverDisplayMode {
  if (PORTRAIT_MOCKUP_IMAGES.has(src) || src.includes('/mockups/')) {
    return 'portrait';
  }
  if (SQUARE_OR_ULTRAWIDE_IMAGES.has(src)) {
    return 'square_or_ultrawide';
  }
  return 'landscape';
}

const discoveryLinks = [
  { href: '/campus', label: 'Campuses', desc: `${campusList.length} university hubs`, icon: Building2 },
  { href: '/tea', label: 'Campus Tea', desc: 'College boards', icon: Flame },
  { href: '/confessions', label: 'Confessions', desc: 'Anonymous feed', icon: MessageSquare },
  { href: '/vs', label: 'Comparisons', desc: 'App alternatives', icon: Scale },
  { href: '/vibe', label: 'Personality quiz', desc: 'Find your campus type', icon: Compass },
];

export default function BlogPostPage({ params }: Props) {
  const post = blogPosts.find((p) => p.slug === params.slug);
  if (!post) notFound();

  const personalityGuide = post.category === 'Personality';
  const articleText = post.content.join(' ');
  const mentioned = personalityGuide ? personalityTypes.filter(t => articleText.includes(t.code)) : [];
  const links = readingLinks[post.slug];
  const relatedPosts = (links?.related ?? []).flatMap(slug => blogPosts.filter(p => p.slug === slug));
  const comparisons = (links?.compare ?? []).flatMap(slug => competitorList.filter(c => c.slug === slug));

  const imageUrl = post.featuredImage.startsWith('http')
    ? post.featuredImage
    : `https://www.othrhalff.in${post.featuredImage}`;
  const coverMode = getCoverDisplayMode(post.featuredImage);
  const authorInitials = getInitials(post.author.name);
  const hasUpdatedDate = Boolean(post.modifiedDate && post.modifiedDate !== post.publishedDate);

  const seenIds = new Map<string, number>();
  const blocks = post.content.map((paragraph, idx) => {
    if (paragraph.startsWith('### ')) {
      const heading = paragraph.replace('### ', '').trim();
      const rawId = toSectionSlug(heading, idx);
      const count = seenIds.get(rawId) || 0;
      seenIds.set(rawId, count + 1);
      const id = count === 0 ? rawId : `${rawId}-${count + 1}`;
      return { type: 'heading' as const, text: heading, id };
    }
    return { type: 'paragraph' as const, text: paragraph, id: '' };
  });

  const tocItems = blocks.filter(
    (block): block is { type: 'heading'; text: string; id: string } => block.type === 'heading'
  );

  const editorialTeam = post.author.organization || post.author.name === 'Othrhalff Editorial Team';
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    articleSection: post.category,
    inLanguage: 'en',
    url: 'https://www.othrhalff.in/blog/' + post.slug,
    description: post.metaDescription,
    image: imageUrl,
    datePublished: post.publishedDate,
    dateModified: post.modifiedDate,
    author: {
      '@type': editorialTeam ? 'Organization' : 'Person',
      name: post.author.name,
      jobTitle: editorialTeam ? undefined : post.author.role,
      url: 'https://www.othrhalff.in/team',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Othrhalff',
      url: 'https://www.othrhalff.in',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.othrhalff.in/favicon.png',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://www.othrhalff.in/blog/${post.slug}`,
    },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: post.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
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
        name: 'Blog',
        item: 'https://www.othrhalff.in/blog',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: `https://www.othrhalff.in/blog/${post.slug}`,
      },
    ],
  };

  return (
    <article className="relative min-h-screen overflow-x-clip bg-[#09090B] font-sans text-zinc-100 antialiased selection:bg-[#F45D9B]/30 selection:text-white">
      <style
        dangerouslySetInnerHTML={{
          __html:
            ".font-geist { font-family: 'Geist', ui-sans-serif, system-ui, -apple-system, sans-serif; }",
        }}
      />

      {/* Structured Data (SSR HTML) */}
      <script
        id="article-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        id="breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {post.faqs.length > 0 && (
        <script
          id="faq-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      {/* Luma-style Soft Organic Ambient Light Pools */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-40 -top-36 h-[34rem] w-[34rem] rounded-full bg-[rgba(244,93,155,0.11)] blur-[120px]" />
        <div className="absolute -right-32 top-24 h-[38rem] w-[38rem] rounded-full bg-[rgba(124,58,237,0.09)] blur-[140px]" />
        <div className="absolute bottom-0 left-1/3 h-[28rem] w-[42rem] rounded-full bg-[rgba(99,102,241,0.06)] blur-[130px]" />
      </div>

      {/* Minimal Translucent Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#09090B]/70 backdrop-blur-2xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <Link href="/" className="flex shrink-0 items-center gap-2 text-white">
              <Ghost className="h-[18px] w-[18px] text-[#F45D9B]" />
              <span className="font-geist text-[15px] font-semibold tracking-tight">
                OthrHalff
              </span>
            </Link>
            <span className="hidden h-4 w-px bg-white/10 sm:block" aria-hidden="true" />
            <Link
              href="/blog"
              className="group inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
              <span>All articles</span>
            </Link>
          </div>

          <span className="hidden rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-zinc-300 md:inline-flex">
            {post.category}
          </span>

          <Link
            href="/login"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
          >
            <span>Get Started</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
        {/* 2-Column Editorial Detail Layout */}
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
          {/* LEFT MAIN COLUMN */}
          <div className="min-w-0">
            {/* Subtle Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500"
            >
              <Link href="/" className="transition-colors hover:text-zinc-200">
                Home
              </Link>
              <ChevronRight className="h-3 w-3 text-zinc-600" />
              <Link href="/blog" className="transition-colors hover:text-zinc-200">
                Blog
              </Link>
              <ChevronRight className="h-3 w-3 text-zinc-600" />
              <span className="text-zinc-300">{post.category}</span>
            </nav>

            {/* Cover Visual Frame */}
            {coverMode === 'portrait' ? (
              <div className="flex justify-center py-2 sm:py-4">
                <img
                  src={post.featuredImage}
                  alt={post.title}
                  className="h-[260px] w-auto max-w-full object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.55)] sm:h-[300px]"
                />
              </div>
            ) : coverMode === 'square_or_ultrawide' ? (
              <div className="flex justify-center py-2 sm:py-4">
                <img
                  src={post.featuredImage}
                  alt={post.title}
                  className="max-h-[260px] w-auto max-w-full rounded-xl object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.55)] sm:max-h-[300px]"
                />
              </div>
            ) : (
              <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.03] p-2">
                <div className="relative aspect-[1200/630] w-full overflow-hidden rounded-2xl bg-zinc-900">
                  <img
                    width={1200} height={630}
                    src={post.featuredImage}
                    alt={post.title}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </div>
            )}

            {/* Article Title */}
            <header className="mt-8">
              <div className="mb-4 flex flex-wrap items-center gap-2 text-[11px] font-medium text-zinc-400">
                <span className="rounded-full border border-white/[0.09] bg-white/[0.04] px-2.5 py-0.5 text-zinc-200">
                  {post.category}
                </span>
                <span className="text-zinc-600">/</span>
                <span>{post.readTime}</span>
              </div>

              <h1 className="font-geist text-3xl font-semibold leading-[1.06] tracking-[-0.04em] text-white sm:text-5xl">
                {post.title}
              </h1>

              {/* Compact Mobile Meta Row (Desktop uses right sidebar card) */}
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-white/[0.07] py-3.5 text-xs text-zinc-400 lg:hidden">
                <span className="inline-flex items-center gap-2 font-medium text-zinc-200">
                  <User className="h-3.5 w-3.5 text-zinc-500" />
                  {post.author.name}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                  <time dateTime={post.publishedDate}>{post.publishedDate}</time>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-zinc-500" />
                  {post.readTime}
                </span>
              </div>

              {/* Lead Excerpt */}
              <p className="mt-7 border-l-2 border-[#F45D9B]/70 pl-5 text-[17px] leading-[1.68] text-zinc-300 sm:text-lg">
                {post.excerpt}
              </p>
            </header>

            {/* Article Prose */}
            <div className="mt-10 space-y-6 text-[16.5px] leading-[1.82] text-zinc-300">
              {blocks.map((block, idx) => {
                if (block.type === 'heading') {
                  return (
                    <h2
                      key={idx}
                      id={block.id}
                      className="font-geist scroll-mt-24 pt-6 text-2xl font-semibold tracking-[-0.025em] text-white sm:text-[1.75rem]"
                    >
                      {block.text}
                    </h2>
                  );
                }
                return <p key={idx}>{renderFormattedText(block.text)}</p>;
              })}
            </div>

            {personalityGuide && (
              <section className="mt-10 border-y border-white/10 py-7">
                <h2 className="text-xl font-semibold tracking-tight">Explore your campus type</h2>
                {mentioned.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {mentioned.map(({ code }) => (
                      <Link key={code} href={'/vibe/' + code.toLowerCase()} prefetch={false}
                        className="flex items-center gap-2 rounded-full border border-white/10 py-2 pl-2 pr-4 text-sm hover:border-pink-300">
                        <img src={'/vibe-art/' + code.toLowerCase() + '.svg'} alt="" width={25} height={25} />{code}
                      </Link>
                    ))}
                  </div>
                )}
                <div className="mt-5 flex items-center gap-5 flex-wrap text-sm">
                  <Link href="/vibe#quiz" className="flex items-center gap-2 font-semibold text-pink-300">Take the free quiz <ArrowRight size={16}/></Link>
                  <Link href="/vibe#types">All 16 types</Link>
                  <Link href="/compatibility">Compare two types</Link>
                </div>
                {post.slug === 'mbti-personality-types-explained-for-students' && (
                  <p className="mt-5 text-sm text-zinc-400">For the original type descriptions, see the <a className="underline" href="https://www.myersbriggs.org/my-mbti-personality-type/the-16-mbti-personality-types/">Myers &amp; Briggs Foundation</a>. The festival examples and campus quiz are our own.</p>
                )}
              </section>
            )}

            {links?.action && (
              <section className="mt-9 border-y border-white/10 py-6">
                {comparisons.length > 0 && (
                  <>
                    <h2 className="text-xl font-semibold">Compare the apps</h2>
                    <div className="my-4 flex flex-wrap gap-2">
                      {comparisons.map(comp => (
                        <Link key={comp.slug} href={'/vs/' + comp.slug} prefetch={false}
                          className="inline-flex items-center gap-2 border border-white/15 rounded-full px-4 py-3 text-sm hover:border-pink-300">
                          {comp.name} vs OthrHalff <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  </>
                )}
                {post.slug === 'chhattisgarh-college-guide-nit-raipur-amity-iit-bhilai' && (
                  <div className="flex gap-4 mb-5">
                    <Link className="underline" href="/campus/nit-raipur">NIT Raipur</Link>
                    <Link className="underline" href="/campus/amity-raipur">Amity Raipur</Link>
                  </div>
                )}
                <Link href={links.action[1]} className="inline-flex items-center gap-2 font-semibold text-pink-300">
                  {links.action[0]} <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </section>
            )}
            {links?.sources?.length && (
              <section className="mt-7">
                <h2 className="text-sm font-semibold">Sources and further reading</h2>
                <ul className="flex flex-wrap gap-x-5 gap-y-2 mt-3 text-sm text-zinc-300">
                  {links.sources.map(([label, url]) => <li key={url}><a href={url} className="underline underline-offset-4 hover:text-white">{label}</a></li>)}
                </ul>
              </section>
            )}

            {/* Hairline FAQ Accordion (Native details/summary, zero JS) */}
            {post.faqs.length > 0 && (
              <section className="mt-14">
                <h2 className="font-geist mb-4 text-xl font-semibold tracking-[-0.025em] text-white">
                  Frequently asked questions
                </h2>
                <div className="divide-y divide-white/[0.07] rounded-2xl border border-white/[0.08] bg-white/[0.025]">
                  {post.faqs.map((faq, index) => (
                    <details key={index} className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-medium text-zinc-100 transition-colors hover:text-white [&::-webkit-details-marker]:hidden">
                        <span>{faq.question}</span>
                        <ChevronDown className="h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 group-open:rotate-180 group-open:text-zinc-200" />
                      </summary>
                      <div className="px-5 pb-5 pt-0 text-[15px] leading-relaxed text-zinc-400">
                        {faq.answer}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* RIGHT STICKY SIDEBAR (Luma Event-Card Aesthetic) */}
          <aside className="mt-12 space-y-4 self-start lg:sticky lg:top-24 lg:mt-0">
            {/* Author & Article Info Card */}
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl">
              <div className="flex items-center gap-3 pb-4">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.06] text-xs font-semibold text-zinc-100"
                  aria-hidden="true"
                >
                  {authorInitials || <User className="h-4 w-4 text-zinc-300" />}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{post.author.name}</p>
                  <p className="truncate text-xs text-zinc-400">{post.author.role}</p>
                </div>
              </div>

              <dl className="divide-y divide-white/[0.06] border-t border-white/[0.06] text-xs">
                <div className="flex items-center justify-between gap-3 py-3">
                  <dt className="inline-flex items-center gap-2 text-zinc-500">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Published</span>
                  </dt>
                  <dd className="font-medium text-zinc-200">
                    <time dateTime={post.publishedDate}>{post.publishedDate}</time>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-3">
                  <dt className="inline-flex items-center gap-2 text-zinc-500">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Read time</span>
                  </dt>
                  <dd className="font-medium text-zinc-200">{post.readTime}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-3">
                  <dt className="inline-flex items-center gap-2 text-zinc-500">
                    <Layers className="h-3.5 w-3.5" />
                    <span>Category</span>
                  </dt>
                  <dd className="font-medium text-zinc-200">{post.category}</dd>
                </div>
                {hasUpdatedDate && (
                  <div className="flex items-center justify-between gap-3 pt-3">
                    <dt className="inline-flex items-center gap-2 text-zinc-500">
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Updated</span>
                    </dt>
                    <dd className="font-medium text-zinc-200">
                      <time dateTime={post.modifiedDate}>{post.modifiedDate}</time>
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Table of Contents Card */}
            {tocItems.length > 0 && (
              <nav
                aria-label="On this page"
                className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 backdrop-blur-xl"
              >
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  On this page
                </p>
                <ul className="space-y-2 text-[13px]">
                  {tocItems.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="block leading-snug text-zinc-400 transition-colors hover:text-white"
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            {/* Luma RSVP-Style Join Card */}
            <div className="rounded-2xl border border-white/[0.1] bg-white/[0.035] p-5 backdrop-blur-xl">
              <h2 className="font-geist text-base font-semibold tracking-tight text-white">
                {personalityGuide ? "Which type sounds like you?" : "Explore OthrHalff"}
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                {personalityGuide ? 'Eight questions about college life. No account needed.' : 'Meet peers, find study partners, and post anonymously. Free with Google or magic link.'}
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <Link
                  href={links?.action?.[1] ?? "/vibe#quiz"}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
                >
                  <span>{links?.action?.[0] ?? 'Find my campus type'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex w-full items-center justify-center rounded-full border border-white/[0.1] bg-transparent px-4 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/20 hover:bg-white/[0.05] hover:text-white"
                >
                  Join OthrHalff
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Explore Strip */}
        <section className="mt-16 border-t border-white/[0.07] pt-10">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
            Explore OthrHalff
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {discoveryLinks.map(({ href, label, desc, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5 transition-all hover:border-white/[0.14] hover:bg-white/[0.05]"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-zinc-300 transition-colors group-hover:text-white">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-medium text-zinc-100 group-hover:text-white">
                    {label}
                  </span>
                  <span className="block truncate text-[11px] text-zinc-500">{desc}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Related Articles (3-up Luma Hairline Cards) */}
        {relatedPosts.length > 0 && (
          <section className="mt-14 border-t border-white/[0.07] pt-12">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <h2 className="font-geist text-2xl font-semibold tracking-[-0.03em] text-white">
                  Keep reading
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  More guides and stories from campus life.
                </p>
              </div>
              <Link
                href="/blog"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
              >
                <span>All articles</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {relatedPosts.map((rel) => {
                const relMode = getCoverDisplayMode(rel.featuredImage);
                return (
                  <Link
                    key={rel.slug}
                    href={`/blog/${rel.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.025] transition-all hover:border-white/[0.14] hover:bg-white/[0.05]"
                  >
                    <div
                      className={`relative aspect-[1200/630] w-full overflow-hidden border-b border-white/[0.06] ${
                        relMode === 'landscape'
                          ? 'bg-zinc-900'
                          : relMode === 'portrait'
                            ? 'flex items-center justify-center py-2'
                            : 'flex items-center justify-center p-3'
                      }`}
                    >
                      <img
                        src={rel.featuredImage}
                        alt={rel.title}
                        className={
                          relMode === 'portrait'
                            ? 'h-full max-h-36 w-auto max-w-full object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)] transition-transform duration-500 group-hover:scale-105'
                            : relMode === 'square_or_ultrawide'
                              ? 'max-h-full max-w-full rounded-lg object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:scale-105'
                              : 'h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105'
                        }
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <p className="text-[11px] font-medium text-zinc-500">{rel.category}</p>
                        <h3 className="font-geist mt-1.5 text-[15px] font-semibold leading-snug tracking-tight text-zinc-100 transition-colors group-hover:text-white line-clamp-2">
                          {rel.title}
                        </h3>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px] text-zinc-500">
                        <time dateTime={rel.publishedDate}>{rel.publishedDate}</time>
                        <span>{rel.readTime}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </article>
  );
}
