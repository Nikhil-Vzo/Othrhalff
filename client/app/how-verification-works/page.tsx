import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Ghost,
  Lock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Footer } from '../../src/components/Footer';

export const metadata: Metadata = {
  title: 'How Verification & Sign-In Work',
  description:
    'A plain-language explanation of how OthrHalff sign-in works today (Google or email magic link), what is checked, what is not checked, planned student email verification, and reporting.',
  alternates: {
    canonical: 'https://www.othrhalff.in/how-verification-works',
  },
  openGraph: {
    title: 'How Verification & Sign-In Work | OthrHalff',
    description:
      'Transparent breakdown of Google and magic-link sign-in, campus selection, chat encryption reality, and abuse reporting on OthrHalff.',
    url: 'https://www.othrhalff.in/how-verification-works',
    type: 'website',
    images: [{ url: 'https://www.othrhalff.in/og-image.webp', width: 1200, height: 630 }],
  },
};

export default function HowVerificationWorksPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: 'How Verification & Sign-In Work',
        url: 'https://www.othrhalff.in/how-verification-works',
        description:
          'Transparent explanation of OthrHalff sign-in, what is checked today, what is not checked, and how reporting works.',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.othrhalff.in' },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'How Verification Works',
            item: 'https://www.othrhalff.in/how-verification-works',
          },
        ],
      },
    ],
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0c0c10] font-sans text-[#faf9fc] selection:bg-[#ffbbd7] selection:text-[#151017]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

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

      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#0c0c10]/75 backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="group flex shrink-0 items-center gap-2">
            <Ghost className="h-5 w-5 text-[#ff94bc] transition-transform duration-300 group-hover:scale-105" />
            <span className="text-[15px] font-bold tracking-tight text-white">
              Othr<span className="text-zinc-400">Halff</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-7 text-[13px] font-medium text-zinc-400 md:flex">
            <Link href="/faq" className="transition-colors hover:text-white">FAQ</Link>
            <Link href="/safety" className="transition-colors hover:text-white">Safety</Link>
            <Link href="/privacy" className="transition-colors hover:text-white">Privacy</Link>
            <Link href="/guidelines" className="transition-colors hover:text-white">Guidelines</Link>
          </nav>

          <Link
            href="/login"
            className="inline-flex shrink-0 items-center rounded-full bg-[#fff2f7] px-4 py-2 text-xs font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
          >
            Sign in
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-4xl px-5 pt-14 pb-24 sm:px-8 sm:pt-20">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs font-medium text-zinc-500">
          <Link href="/" className="transition-colors hover:text-zinc-300">Home</Link>
          <span>/</span>
          <span className="text-[#ffbbd7]">How Verification Works</span>
        </nav>

        <header className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1 text-[11px] font-medium text-zinc-300">
            <ShieldCheck size={13} className="text-[#ff94bc]" aria-hidden="true" />
            <span>Honest trust &amp; safety documentation</span>
          </p>
          <h1 className="mt-5 text-[clamp(34px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.045em] text-white">
            How sign-in &amp; verification <span className="font-serif italic font-normal text-[#ffbbd7]">actually work.</span>
          </h1>
          <p className="mt-4 text-[16px] leading-[1.72] text-[#c3bfc9]">
            We want students to know exactly what we check today, what we do not check, and what is still planned — matching our{' '}
            <Link href="/privacy" className="text-[#ffbbd7] underline decoration-[#ffbbd7]/40 underline-offset-4 hover:text-white">
              Privacy Policy
            </Link>
            .
          </p>
        </header>

        {/* Step-by-step live flow */}
        <section className="mt-12 space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-white">What happens today</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <article className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
              <span className="font-mono text-xs text-[#ff94bc]">01</span>
              <h3 className="mt-2 text-base font-semibold text-white">Sign in with Google or Magic Link</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Authentication runs through Supabase using Google OAuth or a one-time email magic link. No .edu address is required.
              </p>
            </article>
            <article className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
              <span className="font-mono text-xs text-[#ff94bc]">02</span>
              <h3 className="mt-2 text-base font-semibold text-white">Choose your campus profile</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                You self-report your name, age (18+), gender, college, branch, year, and connection goals so feeds stay relevant.
              </p>
            </article>
            <article className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
              <span className="font-mono text-xs text-[#ff94bc]">03</span>
              <h3 className="mt-2 text-base font-semibold text-white">Control visibility &amp; safety</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Anonymous confessions hide your public display name and avatar. Matching requires mutual action, and every chat supports blocking and reporting.
              </p>
            </article>
          </div>
        </section>

        {/* Checked vs Not Checked */}
        <section className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-emerald-300">
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>What IS checked today</span>
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-zinc-300">
              <li>Email ownership via Google OAuth or one-time magic-link confirmation.</li>
              <li>Authenticated session tokens enforced by database Row Level Security.</li>
              <li>Self-declared age range check (18 to 120) during onboarding.</li>
              <li>Content moderation and user-submitted abuse reports.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-amber-300">
              <XCircle size={18} aria-hidden="true" />
              <span>What is NOT checked today</span>
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-zinc-300">
              <li>University enrolment records, student ID cards, or internal college portals.</li>
              <li>Whether a selected college matches an institutional .edu or .ac.in email domain.</li>
              <li>Offline identity or behavior — always meet new people in public campus spaces.</li>
            </ul>
          </div>
        </section>

        {/* Planned item */}
        <section className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#ff94bc]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-white">Planned: Optional institutional email verification</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Optional college-email verification (.edu / .ac.in) is <strong className="text-zinc-200">planned</strong> as a future trust signal and is <strong className="text-zinc-200">not live today</strong>. We do not publish a launch date until it is built and tested.
              </p>
            </div>
          </div>
        </section>

        {/* Encryption truth */}
        <section className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#ff94bc]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-white">Encryption &amp; anonymity reality</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Chat messages are encrypted in transit (TLS) and stored server-side so they sync across devices. They are <strong className="text-zinc-200">not end-to-end encrypted</strong>. Staff can access message content only to investigate verified reports of abuse, harassment, or illegal activity, or when legally required. Anonymous confessions hide your name from other users, not from server logs required for safety or legal compliance.
              </p>
            </div>
          </div>
        </section>

        {/* Failure & reporting */}
        <section className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6">
          <div className="flex items-start gap-3">
            <Flag className="mt-0.5 h-5 w-5 shrink-0 text-[#ff94bc]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-white">If sign-in fails or you need to report someone</h2>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-400">
                <li className="flex items-start gap-2">
                  <AlertTriangle size={14} className="mt-1 shrink-0 text-amber-400" aria-hidden="true" />
                  <span>If a magic link expires or Google sign-in fails, retry from <Link href="/login" className="text-[#ffbbd7] hover:underline">/login</Link> or check your spam folder. No account data is published until you complete onboarding.</span>
                </li>
                <li>Use <strong className="text-zinc-200">Block &amp; Report</strong> inside any chat menu to immediately stop contact and notify us.</li>
                <li>For serious safety or privacy concerns, submit a ticket on <Link href="/contact" className="text-[#ffbbd7] hover:underline">/contact</Link> or review our <Link href="/guidelines" className="text-[#ffbbd7] hover:underline">Community Guidelines</Link>.</li>
              </ul>
            </div>
          </div>
        </section>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link
            href="/faq"
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.08]"
          >
            Read FAQ
          </Link>
          <Link
            href="/safety"
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.08]"
          >
            Safety tips
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-full bg-[#fff2f7] px-5 py-2.5 text-sm font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
          >
            <span>Go to sign in</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
