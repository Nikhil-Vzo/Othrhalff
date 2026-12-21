import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Ghost, HelpCircle, ShieldCheck } from 'lucide-react';
import { Footer } from '../../src/components/Footer';

interface FaqEntry {
  question: string;
  answer: string;
  links?: { label: string; href: string }[];
}

const FAQ_ENTRIES: FaqEntry[] = [
  {
    question: 'Is OthrHalff free to use?',
    answer:
      'Yes. You can browse campus hubs, read anonymous confessions, take the personality archetype quiz, and join student conversations for free. We do not list paid plans or subscription pricing on the site.',
    links: [
      { label: 'Explore campuses', href: '/campus' },
      { label: 'Take the archetype quiz', href: '/vibe' },
    ],
  },
  {
    question: 'Is it OthrHalff or Other Half?',
    answer:
      'The official name and domain are OthrHalff (spelled O-T-H-R H-A-L-F-F — your other half on campus) at www.othrhalff.in.',
    links: [{ label: 'Visit the homepage', href: '/' }],
  },
  {
    question: 'How does sign-in and verification work?',
    answer:
      'Today, accounts sign in with Google or an email magic link — you do not need a .edu email address. Selecting a university on your profile helps organize your feed, but it does not independently verify university enrolment. Automated institutional email verification is planned, not live yet.',
    links: [
      { label: 'How verification works', href: '/how-verification-works' },
      { label: 'Privacy Policy', href: '/privacy' },
    ],
  },
  {
    question: 'Is OthrHalff safe, and are chats end-to-end encrypted?',
    answer:
      'Chats are encrypted in transit (TLS) and stored server-side so messages sync across your devices, so they are not end-to-end encrypted. Staff can only review stored message content when investigating verified reports of abuse, harassment, or illegal activity, or when legally required. Every chat includes block and report controls.',
    links: [
      { label: 'Safety Tips', href: '/safety' },
      { label: 'Privacy Policy', href: '/privacy' },
    ],
  },
  {
    question: 'How do I post an anonymous confession?',
    answer:
      'Open the confessions feed to read public posts without signing in, or share an anonymous thought without displaying your public profile name or avatar. Keep posts free of real students’ private details, threats, or harassment — anonymous posting is still subject to community moderation and legal compliance.',
    links: [
      { label: 'Open confessions feed', href: '/confessions' },
      { label: 'Community Guidelines', href: '/guidelines' },
    ],
  },
  {
    question: 'Is OthrHalff affiliated with my university?',
    answer:
      'No. OthrHalff is an independent student platform and is not affiliated with, authorized by, or endorsed by any university or college. Institution names are used solely so students can identify and browse relevant campus communities.',
    links: [{ label: 'Terms of Service', href: '/terms' }],
  },
  {
    question: 'How do I find a study partner on campus?',
    answer:
      'Sign in, pick your university, branch, and year during setup, and use Discover to connect with classmates looking for study sessions, gym buddies, or friendships. If you meet in person, stick to public campus spaces like the library or canteen.',
    links: [
      { label: 'Browse campus hubs', href: '/campus' },
      { label: 'Read safety tips', href: '/safety' },
    ],
  },
  {
    question: 'What is Campus Tea?',
    answer:
      'Campus Tea is the university-specific confession board view inside OthrHalff. Each board only shows posts tagged for that campus, and boards with no posts stay empty rather than showing filler content from another college.',
    links: [{ label: 'Browse Campus Tea boards', href: '/tea' }],
  },
  {
    question: 'How does OthrHalff compare to Omegle, Yik Yak, or dating apps?',
    answer:
      'OthrHalff combines browser-accessible campus confession boards, personality archetype guides, and account-based 1-on-1 conversations rather than unmoderated anonymous video roulette or global swipe decks. Check our side-by-side comparison pages for honest tradeoffs, including where other apps have larger networks.',
    links: [{ label: 'Compare 12 apps', href: '/vs' }],
  },
];

export const metadata: Metadata = {
  title: 'FAQ – Common Questions About Campus Confessions & Connections',
  description:
    'Honest, guest-readable answers to common questions about OthrHalff: pricing, spelling (O-T-H-R H-A-L-F-F), sign-in and verification, encryption, anonymous confessions, and university affiliation.',
  alternates: {
    canonical: 'https://www.othrhalff.in/faq',
  },
  openGraph: {
    title: 'OthrHalff FAQ – Honest Answers for Students',
    description:
      'Plain-language answers about OthrHalff sign-in, verification, privacy, anonymous confessions, campus boards, and spelling.',
    url: 'https://www.othrhalff.in/faq',
    type: 'website',
    images: [{ url: 'https://www.othrhalff.in/og-image.webp', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OthrHalff FAQ – Honest Answers for Students',
    description:
      'Everything students ask about OthrHalff: sign-in, privacy, confessions, campuses, and spelling.',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function FaqPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.othrhalff.in' },
          { '@type': 'ListItem', position: 2, name: 'FAQ', item: 'https://www.othrhalff.in/faq' },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQ_ENTRIES.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0c0c10] font-sans text-[#faf9fc] selection:bg-[#ffbbd7] selection:text-[#151017]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Ambient radial light pools */}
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

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#0c0c10]/75 backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="group flex shrink-0 items-center gap-2">
            <Ghost className="h-5 w-5 text-[#ff94bc] transition-transform duration-300 group-hover:scale-105" />
            <span className="text-[15px] font-bold tracking-tight text-white">
              Othr<span className="text-zinc-400">Halff</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-7 text-[13px] font-medium text-zinc-400 md:flex">
            <Link href="/campus" className="transition-colors hover:text-white">Campuses</Link>
            <Link href="/tea" className="transition-colors hover:text-white">Campus Tea</Link>
            <Link href="/how-verification-works" className="transition-colors hover:text-white">Verification</Link>
            <Link href="/vs" className="transition-colors hover:text-white">Compare</Link>
            <Link href="/blog" className="transition-colors hover:text-white">Blog</Link>
          </nav>

          <Link
            href="/login"
            className="inline-flex shrink-0 items-center rounded-full bg-[#fff2f7] px-4 py-2 text-xs font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
          >
            Join free
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-4xl px-5 pt-14 pb-24 sm:px-8 sm:pt-20">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs font-medium text-zinc-500">
          <Link href="/" className="transition-colors hover:text-zinc-300">Home</Link>
          <span>/</span>
          <span className="text-[#ffbbd7]">FAQ</span>
        </nav>

        <header className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1 text-[11px] font-medium text-zinc-300">
            <HelpCircle size={13} className="text-[#ff94bc]" aria-hidden="true" />
            <span>Plain-language FAQ</span>
          </p>
          <h1 className="mt-5 text-[clamp(36px,5.2vw,60px)] font-semibold leading-[1.04] tracking-[-0.045em] text-white">
            Frequently asked <span className="font-serif italic font-normal text-[#ffbbd7]">questions.</span>
          </h1>
          <p className="mt-4 text-[16px] leading-[1.72] text-[#c3bfc9]">
            Direct answers about how OthrHalff (O-T-H-R H-A-L-F-F) actually works today — no login required to read.
          </p>
        </header>

        {/* Visible Q&A rendered directly in HTML */}
        <section className="mt-12 space-y-4">
          {FAQ_ENTRIES.map((item) => (
            <article
              key={item.question}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 transition-colors hover:border-white/[0.14]"
            >
              <h2 className="text-lg font-semibold leading-snug text-white">{item.question}</h2>
              <p className="mt-3 text-[15px] leading-[1.75] text-zinc-300">{item.answer}</p>
              {item.links && item.links.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-4">
                  {item.links.map((l) => (
                    <Link
                      key={l.href + l.label}
                      href={l.href}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#ffbbd7] transition-colors hover:text-white"
                    >
                      <span>{l.label}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              )}
            </article>
          ))}
        </section>

        <section className="mt-14 flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/[0.09] bg-white/[0.03] p-8 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#ff94bc]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-white">Still have a question?</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Read our full sign-in &amp; safety breakdown or message support directly.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/how-verification-works"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/[0.08]"
            >
              Verification details
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#fff2f7] px-5 py-2.5 text-xs font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
            >
              <span>Contact us</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
