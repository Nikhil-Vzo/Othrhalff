import { Metadata } from 'next';
import Link from 'next/link';
import { Confessions } from '../../src/views/Confessions';

export const metadata: Metadata = {
  title: 'Anonymous College Confessions',
  description:
    'Read anonymous college confessions, browse your campus board, or share a thought without showing your public profile name or avatar.',
  alternates: {
    canonical: '/confessions',
  },
  openGraph: {
    title: 'Anonymous College Confessions | OthrHalff',
    description:
      'Read anonymous college confessions, browse 120 campus tea boards, or share a thought without showing your public profile name.',
    url: 'https://www.othrhalff.in/confessions',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function Page() {
  const ssrIntro = (
    <section
      aria-label="About OthrHalff anonymous confessions"
      className="max-w-3xl mx-auto rounded-2xl border border-white/10 bg-[#0c0c10]/80 p-4 sm:p-5 text-sm text-gray-300 space-y-2.5"
    >
      <h2 className="text-sm font-semibold text-white">
        Public campus confessions, without your public profile name
      </h2>
      <p className="text-xs sm:text-sm leading-relaxed text-gray-400">
        Browse anonymous thoughts, campus polls, and exam-week vents from college students across
        India and beyond. Public posts can be read without signing in. To keep the feed safe,
        avoid sharing private names, phone numbers, room numbers, or threats — reporting tools and
        moderation rules apply to every post.
      </p>
      <nav
        aria-label="Explore related campus pages"
        className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1 text-xs font-medium text-pink-300"
      >
        <Link href="/tea" className="hover:text-white underline underline-offset-4">
          Campus Tea Boards
        </Link>
        <Link href="/campus" className="hover:text-white underline underline-offset-4">
          All 120 Campuses
        </Link>
        <Link href="/vibe" className="hover:text-white underline underline-offset-4">
          Personality Quiz
        </Link>
        <Link href="/compatibility" className="hover:text-white underline underline-offset-4">
          Compatibility Guide
        </Link>
        <Link href="/vs" className="hover:text-white underline underline-offset-4">
          Compare 12 Apps
        </Link>
        <Link href="/faq" className="hover:text-white underline underline-offset-4">
          FAQ
        </Link>
        <Link href="/guidelines" className="hover:text-white underline underline-offset-4">
          Guidelines
        </Link>
        <Link href="/how-verification-works" className="hover:text-white underline underline-offset-4">
          How Sign-In Works
        </Link>
      </nav>
    </section>
  );

  return <Confessions ssrIntro={ssrIntro} />;
}
