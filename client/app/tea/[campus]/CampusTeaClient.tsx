'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Compass,
  Ghost,
  MapPin,
  MessageCircle,
  MessageSquarePlus,
  Share2,
  ShieldCheck,
  SmilePlus,
  Sparkles,
} from 'lucide-react';
import { campusList } from '../../../src/seo/data/campuses';
import { supabase } from '../../../src/lib/supabase';
import { Confession } from '../../../src/types';
import { VideoPlayer } from '../../../src/components/VideoPlayer';
import { AuthPromptModal } from '../../../src/components/AuthPromptModal';
import { useAuth } from '../../../src/context/AuthContext';
import { Footer } from '../../../src/components/Footer';
import { campusPostFilter, campusForPost } from '../../../src/seo/campusIdentity';

interface Props {
  campusSlug: string;
  editorial?: {
    teaIntro: string;
    teaGuidelines: string[];
    teaFaqs: { question: string; answer: string }[];
    relatedGuides: { title: string; href: string; label: string }[];
    siblingCampuses: { slug: string; shortName: string; location: string }[];
  };
}

export default function CampusTeaClient({ campusSlug, editorial }: Props) {
  const { currentUser } = useAuth();
  const campus = campusList.find((c) => c.slug === campusSlug) || {
    name: campusSlug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
    shortName: campusSlug.toUpperCase(),
    slug: campusSlug,
    location: 'India',
    country: 'India' as const,
    popularTopics: ['Campus Life', 'Confessions', 'Crushes', 'Exams'],
    studentsCount: '10,000+',
    type: 'University',
  };

  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [customAuthMessage, setCustomAuthMessage] = useState<string | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  useEffect(() => {
    async function loadCampusConfessions() {
      const filter = campusPostFilter(campusSlug);
      if (!supabase || !filter) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('confessions')
          .select(`
            id, text, image_url, university, type, created_at,
            poll_options (id, text, vote_count),
            confession_reactions (emoji),
            confession_comments (id)
          `)
          .or(filter)
          .order('created_at', { ascending: false })
          .limit(15);

        if (!error && data && data.length > 0) {
          formatAndSetConfessions(data.filter(row => campusForPost(row.university)?.slug === campusSlug));
        } else {
          setConfessions([]);
        }
      } catch (err) {
        console.error('Failed to load campus confessions:', err);
      } finally {
        setLoading(false);
      }
    }

    function formatAndSetConfessions(data: any[]) {
      const formatted: Confession[] = data.map((p: any) => {
        const reactionCounts: Record<string, number> = {};
        p.confession_reactions?.forEach((r: any) => {
          reactionCounts[r.emoji] = (reactionCounts[r.emoji] || 0) + 1;
        });

        const isVideo =
          p.type === 'video' || (p.image_url && /\.(mp4|webm|mov)(\?.*)?$/i.test(p.image_url));

        return {
          id: p.id,
          userId: 'Anonymous',
          text: p.text || '',
          imageUrl: isVideo ? undefined : p.image_url,
          videoUrl: isVideo ? p.image_url : undefined,
          timestamp: new Date(p.created_at).getTime(),
          likes: p.confession_reactions?.length || 0,
          reactions: reactionCounts,
          comments: [],
          commentCount: p.confession_comments?.length || 0,
          university: p.university,
          type: (isVideo ? 'video' : p.type) as 'text' | 'poll' | 'video',
          pollOptions: p.poll_options?.map((opt: any) => ({
            id: opt.id,
            text: opt.text,
            votes: opt.vote_count || 0,
          })),
        };
      });

      setConfessions(formatted);
    }

    loadCampusConfessions();
  }, [campusSlug]);

  const handleShare = async (confId: string, confText: string) => {
    const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/tea/${campus.slug}/${confId}`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${campus.shortName} Campus Tea`,
          text: confText.substring(0, 100) + '...',
          url: shareUrl,
        });
      } catch {
        // User cancelled share sheet
      }
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Link copied to clipboard');
    }
  };

  const handleActionIntercept = (action: string) => {
    if (!currentUser) {
      setCustomAuthMessage(`Sign up to ${action} on ${campus.shortName} confessions`);
      setShowAuthModal(true);
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0c0c10] font-sans text-[#faf9fc] selection:bg-[#ffbbd7] selection:text-[#151017]">
      <style
        dangerouslySetInnerHTML={{
          __html: `.font-geist { font-family: Geist, Inter, system-ui, sans-serif; } .tea-serif { font-family: Georgia, serif; font-style: italic; font-weight: 400; }`,
        }}
      />

      {/* Soft organic ambient light pools */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -right-28 -top-24 h-[34rem] w-[36rem] rounded-full blur-[150px]"
          style={{ background: 'rgba(244, 93, 155, 0.11)' }}
        />
        <div
          className="absolute -left-32 top-44 h-[28rem] w-[30rem] rounded-full blur-[155px]"
          style={{ background: 'rgba(124, 58, 237, 0.08)' }}
        />
      </div>

      {/* Floating Toast */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/[0.14] bg-[#16161c]/95 px-4 py-2 text-xs font-medium text-white shadow-xl backdrop-blur-2xl">
          <Sparkles size={13} className="text-[#ff94bc]" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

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
              href="/tea"
              className="hidden items-center gap-1.5 truncate text-[13px] font-medium text-zinc-400 transition-colors hover:text-white sm:inline-flex"
            >
              <ArrowLeft size={13} aria-hidden="true" />
              <span>All boards</span>
            </Link>
          </div>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 text-[13px] font-medium text-zinc-400 md:flex"
          >
            <Link href={`/campus/${campus.slug}`} className="transition-colors hover:text-white">
              {campus.shortName} Hub
            </Link>
            <Link href="/confessions" className="transition-colors hover:text-white">
              Global feed
            </Link>
            <Link href="/vibe" className="transition-colors hover:text-white">
              Personality quiz
            </Link>
          </nav>

          <Link
            href="/confessions"
            className="inline-flex shrink-0 items-center rounded-full bg-[#fff2f7] px-4 py-2 text-xs font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
          >
            Post tea
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pt-10 pb-24 sm:px-8 sm:pt-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-500"
        >
          <Link href="/" className="transition-colors hover:text-zinc-300">
            Home
          </Link>
          <span>/</span>
          <Link href="/tea" className="transition-colors hover:text-zinc-300">
            Campus Tea
          </Link>
          <span>/</span>
          <span className="text-[#ffbbd7]">{campus.shortName}</span>
        </nav>

        {/* 2-Column Editorial Layout: Feed Left, Sticky Sidebar Right */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
          {/* Left Main Column */}
          <div className="min-w-0 space-y-8">
            <header>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1 text-[11px] font-medium text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff94bc]" aria-hidden="true" />
                {campus.shortName} Confession Board
              </p>

              <h1 className="font-geist mt-5 text-[clamp(36px,5vw,58px)] font-semibold leading-[1.04] tracking-[-0.05em] text-white">
                {campus.name}{' '}
                <span className="tea-serif block text-[#ffbbd7]">anonymous tea.</span>
              </h1>

              <p className="mt-4 max-w-xl text-[15.5px] leading-[1.72] text-[#c3bfc9]">
                Candid campus stories, exam vents, and local threads from {campus.shortName} in{' '}
                {campus.location} — posted without revealing your public profile name.
              </p>
            </header>

            {/* Feed Section */}
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
                <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-zinc-400">
                  Latest {campus.shortName} drops
                </h2>
                <span className="font-mono text-[11px] text-zinc-500">
                  {loading ? 'Loading...' : `${confessions.length} ${confessions.length === 1 ? 'post' : 'posts'}`}
                </span>
              </div>

              {loading && (
                <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-10 text-center">
                  <Ghost size={28} className="mx-auto mb-3 text-zinc-600" aria-hidden="true" />
                  <p className="text-sm text-zinc-400">Loading {campus.shortName} board...</p>
                </div>
              )}

              {!loading && confessions.length === 0 && (
                <div className="rounded-3xl border border-white/[0.08] bg-white/[0.025] px-6 py-12 text-center">
                  <Ghost size={32} className="mx-auto mb-3 text-zinc-500" aria-hidden="true" />
                  <h3 className="font-geist text-lg font-semibold text-white">
                    No tea yet for {campus.shortName}
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-zinc-400">
                    There are no confessions tagged for {campus.name} yet. Be the first to post
                    anonymously or browse what other campuses are talking about.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <Link
                      href="/confessions"
                      className="inline-flex items-center gap-2 rounded-full bg-[#fff2f7] px-5 py-2.5 text-xs font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
                    >
                      <MessageSquarePlus size={14} aria-hidden="true" />
                      <span>Browse global confessions</span>
                    </Link>
                    <Link
                      href="/tea"
                      className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white"
                    >
                      Explore other boards
                    </Link>
                  </div>
                </div>
              )}

              {!loading &&
                confessions.map((conf) => (
                  <article
                    key={conf.id}
                    className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition-colors hover:border-white/[0.15] hover:bg-white/[0.04]"
                  >
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.05] text-zinc-400">
                          <Ghost size={16} aria-hidden="true" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-white">Anonymous</span>
                            <span className="rounded-full border border-[#ff94bc]/25 bg-[#ff94bc]/10 px-2 py-0.5 text-[10px] font-medium text-[#ffbbd7]">
                              {campus.shortName}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] text-zinc-500">
                            {new Date(conf.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <Link
                        href={`/tea/${campus.slug}/${conf.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#ffbbd7] transition-colors hover:text-white"
                      >
                        <span>Thread</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </Link>
                    </div>

                    <p className="mb-4 whitespace-pre-wrap text-[15px] leading-[1.7] text-zinc-200">
                      {conf.text}
                    </p>

                    {conf.imageUrl &&
                      !conf.imageUrl.match(/\.(mp4|webm|mov)(\?.*)?$/i) &&
                      conf.type !== 'video' && (
                        <div className="mb-4 overflow-hidden rounded-xl border border-white/[0.07] bg-black/40">
                          <img
                            src={conf.imageUrl}
                            className="max-h-[420px] w-full object-contain"
                            alt="Campus confession media"
                          />
                        </div>
                      )}

                    {(conf.type === 'video' ||
                      conf.videoUrl ||
                      conf.imageUrl?.match(/\.(mp4|webm|mov)(\?.*)?$/i)) && (
                      <div className="mb-4">
                        <VideoPlayer src={conf.videoUrl || conf.imageUrl!} />
                      </div>
                    )}

                    <div className="flex items-center justify-between border-t border-white/[0.06] pt-3">
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => handleActionIntercept('react with emojis')}
                          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
                        >
                          <SmilePlus size={14} aria-hidden="true" />
                          <span>{conf.likes}</span>
                        </button>

                        <Link
                          href={`/tea/${campus.slug}/${conf.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
                        >
                          <MessageCircle size={14} aria-hidden="true" />
                          <span>{conf.commentCount || 0} comments</span>
                        </Link>
                      </div>

                      <button
                        onClick={() => handleShare(conf.id, conf.text)}
                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
                      >
                        <Share2 size={14} aria-hidden="true" />
                        <span>Share</span>
                      </button>
                    </div>
                  </article>
                ))}
            </section>

            {/* Server-rendered Campus Guide, Guidelines, FAQ & Internal Links */}
            {editorial && (
              <div className="space-y-10 border-t border-white/[0.08] pt-10">
                <section className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-8">
                  <h2 className="font-geist text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">
                    About the {campus.shortName} confession board
                  </h2>
                  <p className="mt-3 text-[15px] leading-[1.78] text-zinc-300">
                    {editorial.teaIntro}
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-zinc-400">
                    {editorial.teaGuidelines.map((rule) => (
                      <li key={rule} className="flex items-start gap-2.5">
                        <ShieldCheck
                          size={15}
                          className="mt-0.5 shrink-0 text-[#ff94bc]"
                          aria-hidden="true"
                        />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex flex-wrap gap-4 text-xs font-medium text-[#ffbbd7]">
                    <Link href="/guidelines" className="hover:text-white underline underline-offset-4">
                      Community Guidelines
                    </Link>
                    <Link href="/how-verification-works" className="hover:text-white underline underline-offset-4">
                      How sign-in works
                    </Link>
                    <Link href="/faq" className="hover:text-white underline underline-offset-4">
                      FAQ
                    </Link>
                  </div>
                </section>

                <section>
                  <h2 className="font-geist text-xl font-semibold tracking-[-0.02em] text-white">
                    {campus.shortName} tea board FAQ
                  </h2>
                  <div className="mt-4 divide-y divide-white/[0.07] rounded-2xl border border-white/[0.08] bg-white/[0.025]">
                    {editorial.teaFaqs.map((faq) => (
                      <details key={faq.question} className="group px-6 py-4" open>
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-white">
                          <span>{faq.question}</span>
                          <ChevronDown
                            size={16}
                            className="shrink-0 text-zinc-500 transition-transform duration-200 group-open:rotate-180 group-open:text-[#ff94bc]"
                            aria-hidden="true"
                          />
                        </summary>
                        <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                          {faq.answer}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>

                <section>
                  <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-zinc-400">
                    Related reading for {campus.shortName} students
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {editorial.relatedGuides.map((g) => (
                      <Link
                        key={g.href}
                        href={g.href}
                        className="group rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 transition-all hover:border-white/[0.16] hover:bg-white/[0.05]"
                      >
                        <span className="text-[11px] font-medium text-[#ff94bc]">{g.label}</span>
                        <p className="mt-1.5 text-sm font-semibold leading-snug text-white group-hover:text-[#ffbbd7]">
                          {g.title}
                        </p>
                      </Link>
                    ))}
                  </div>
                </section>

                {editorial.siblingCampuses.length > 0 && (
                  <section>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-zinc-400">
                        More confession boards in {campus.country}
                      </h2>
                      <Link href="/tea" className="text-xs font-medium text-[#ffbbd7] hover:text-white">
                        View all boards
                      </Link>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {editorial.siblingCampuses.map((s) => (
                        <Link
                          key={s.slug}
                          href={`/tea/${s.slug}`}
                          className="rounded-full border border-white/[0.09] bg-white/[0.03] px-3.5 py-1.5 text-xs text-zinc-300 transition-colors hover:border-[#ff94bc]/50 hover:text-white"
                        >
                          {s.shortName} Tea
                        </Link>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>

          {/* Right Sticky Sidebar */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-white/[0.1] bg-gradient-to-b from-white/[0.05] to-white/[0.02] p-6 backdrop-blur-2xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400">
                Board details
              </p>
              <div className="mt-4 divide-y divide-white/[0.07] text-sm">
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <span className="flex items-center gap-2 text-zinc-400">
                    <MapPin size={14} aria-hidden="true" /> City
                  </span>
                  <span className="text-right font-medium text-white">
                    {campus.location.split(',')[0]}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <span className="flex items-center gap-2 text-zinc-400">
                    <ShieldCheck size={14} aria-hidden="true" /> Identity
                  </span>
                  <span className="font-medium text-white">Hidden on feed</span>
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                <Link
                  href="/confessions"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#fff2f7] px-5 py-3 text-sm font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
                >
                  <MessageSquarePlus size={15} aria-hidden="true" />
                  <span>Post anonymous tea</span>
                </Link>
                <Link
                  href={`/campus/${campus.slug}`}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.03] px-5 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.07] hover:text-white"
                >
                  <Compass size={14} aria-hidden="true" />
                  <span>Open {campus.shortName} hub</span>
                </Link>
              </div>
            </div>

            {campus.popularTopics && campus.popularTopics.length > 0 && (
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400">
                  Popular topics
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {campus.popularTopics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-full border border-white/[0.09] bg-white/[0.035] px-3 py-1 text-xs text-zinc-300"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 text-xs leading-relaxed text-zinc-400">
              <p className="font-medium text-white">Keep it kind, keep it safe</p>
              <p className="mt-1.5">
                Anonymous posting without revealing your identity, backed by community moderation
                and reporting tools. Avoid sharing private names or contact details.
              </p>
              <Link
                href="/guidelines"
                className="mt-3 inline-flex items-center gap-1 font-medium text-[#ffbbd7] transition-colors hover:text-white"
              >
                <span>Read guidelines</span>
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>

        <AuthPromptModal
          isOpen={showAuthModal}
          onClose={() => {
            setShowAuthModal(false);
            setCustomAuthMessage(undefined);
          }}
          message={customAuthMessage}
        />
      </main>

      <Footer />
    </div>
  );
}
