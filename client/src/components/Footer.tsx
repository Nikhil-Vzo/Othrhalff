"use client";
import Link from 'next/link';
import { Instagram } from 'lucide-react';
import { TextHoverEffect, FooterBackgroundGradient, FooterSignature } from './ui/hover-footer';

const groups = [
  { title: 'Campus', links: [
    ['Campuses', '/campus'], ['Confessions', '/confessions'],
    ['Tea boards', '/tea'], ['Student Q&A', '/reddit'],
  ] },
  { title: 'Discover', links: [
    ['Vibe quiz', '/vibe'], ['Compatibility', '/compatibility'],
    ['Student guides', '/blog'], ['Compare apps', '/vs'],
  ] },
  { title: 'OthrHalff', links: [
    ['About', '/about'], ['Team', '/team'], ['Careers', '/careers'], ['Contact', '/contact'],
  ] },
  { title: 'Support', links: [
    ['FAQ', '/faq'], ['Safety', '/safety'], ['Guidelines', '/guidelines'],
    ['Verification', '/how-verification-works'],
  ] },
] as const;

export const Footer = ({ signature = false }: { signature?: boolean }) => (
  <footer className="relative overflow-hidden border-t border-white/10 bg-[#090611] pb-8 text-white">
    <FooterBackgroundGradient />
    <div className="relative mx-auto max-w-6xl px-6 sm:px-10">
      <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 py-12 sm:grid-cols-4 sm:py-16">
        {groups.map(({ title, links }) => (
          <div key={title}>
            <h3 className="mb-3 text-base font-semibold tracking-tight">{title}</h3>
            <ul>
              {links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} prefetch={false} className="inline-flex min-h-10 items-center text-sm text-zinc-400 transition-colors hover:text-pink-300 focus-visible:text-pink-300">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 py-6 text-sm text-zinc-400">
        {signature && (
          <a
            href="https://peerpush.com/p/othrhalff"
            target="_blank"
            rel="noopener"
            className="inline-block transition-transform duration-300 hover:scale-105 active:scale-95"
          >
            <img
              src="https://peerpush.com/p/othrhalff/badge.png"
              alt="OthrHalff on PeerPush"
              width={230}
              height={65}
              loading="lazy"
              style={{ width: '158px', height: 'auto' }}
            />
          </a>
        )}
        {/* A pre-rendered page may be opened after the year changes. */}
        <span>© <span suppressHydrationWarning>{new Date().getFullYear()}</span> OthrHalff</span>
        <div className="flex items-center gap-5">
          <Link href="/privacy" className="hover:text-white">Privacy</Link>
          <Link href="/terms" className="hover:text-white">Terms</Link>
          <a href="https://www.instagram.com/othrhalff/" target="_blank" rel="noopener noreferrer"
            aria-label="OthrHalff on Instagram" className="p-1 text-zinc-200 hover:text-pink-300">
            <Instagram size={19} />
          </a>
        </div>
      </div>
    </div>
    <div className={`relative mx-auto flex h-32 w-full max-w-7xl items-center justify-center px-4 sm:h-44 md:h-60 lg:h-72 ${signature ? '-mb-6 sm:mb-0' : '-mb-6 sm:-mb-10 md:-mb-12 lg:-mb-14'}`}>
      {signature ? <FooterSignature /> : <TextHoverEffect text="OTHRHALFF" className="w-full select-none" />}
    </div>
  </footer>
);
