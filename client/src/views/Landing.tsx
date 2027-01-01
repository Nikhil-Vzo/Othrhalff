"use client";

import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Gamepad2, Mic, PhoneOff, Video } from 'lucide-react';
import styles from './LandingStory.module.css';
import Link from 'next/link';
import { useRouter as useNavigate } from 'next/navigation';
import { getAuthErrorRedirect, LOGIN_CALLBACK_FAILURE } from '../lib/authRedirect';
import { useAuth } from '../context/AuthContext';
import { LoadingState } from '../components/LoadingState';

import { Footer } from '../components/Footer';
import {
  MobileNav,
  MobileNavHeader,
  MobileNavMenu,
  MobileNavToggle,
  NavBody,
  NavItems,
  Navbar,
  NavbarButton,
  NavbarLogo,
} from '@/components/ui/resizable-navbar';

import { growthEvent } from '../utils/growth';

function GuideLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} prefetch={false}>
      {children}
    </Link>
  );
}

const MagneticButton: React.FC<{ children: React.ReactNode; onClick: () => void }> = ({ children, onClick }) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  return (
    <button
      onClick={onClick}
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setOffset({ x: (event.clientX - rect.left - rect.width / 2) * 0.18, y: (event.clientY - rect.top - rect.height / 2) * 0.18 });
      }}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
      className={`group inline-flex items-center gap-3 rounded-full px-6 py-3 text-sm font-bold transition-[transform,background,color,box-shadow] duration-300 bg-white text-[#07030d] hover:shadow-[0_16px_42px_rgba(255,255,255,0.22)]`}
    >
      <span>{children}</span>
      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
    </button>
  );
};

function SkyScene() {
  return (
    <section id="experience" className={styles.sky}>
      <picture className={styles.fresco}>
        <source media="(max-width: 759px)" srcSet="/landing/fresco-mobile.webp" />
        <img src="/landing/fresco.webp" loading="lazy" alt="" />
      </picture>
      <span className={styles.reach} aria-hidden="true">
        <img src="/landing/reach.webp?v=2" loading="lazy" alt="" />
        <img src="/landing/reach.webp?v=2" loading="lazy" alt="" />
      </span>
      <div>
        <h2>You’re half the story.</h2>
        <p>Someone on <GuideLink href="/campus">your campus</GuideLink> is hoping you’ll say hi first.</p>
      </div>
    </section>
  );
}

function WhyOthrHalff() {
  return (
    <section id="why-othrhalff" className={styles.info}>
      <h2>What makes OthrHalff different?</h2>
      <dl>
        <div>
          <dt>Talk before you match.</dt>
          <dd>Start with a quick conversation in Speed Discover. <GuideLink href="/vs/omegle">See how it compares to Omegle</GuideLink>.</dd>
        </div>
        <div>
          <dt>Hear what your campus is thinking.</dt>
          <dd>Read <GuideLink href="/tea">campus confessions</GuideLink> or post without showing your name or photo. <GuideLink href="/vs/yikyak">See how it compares to Yik Yak</GuideLink>.</dd>
        </div>
        <div>
          <dt>Have a song in common.</dt>
          <dd>Everyone on Sparx FM hears the same track at the same time. Request your favourite and see who sings along in chat.</dd>
        </div>
      </dl>
    </section>
  );
}

function CallArt() {
  return (
    <div className={styles.callArt}>
      <div className={styles.waveform} aria-hidden="true">
        {Array.from({ length: 59 }, (_, i) => (
          <i key={i} style={{
            height: `${10 + Math.round(75 * Math.abs(Math.sin(i * .44) * Math.cos(i * .17)))}%`,
            animationDelay: `-${i * .13}s`,
          }} />
        ))}
      </div>
      <img loading="lazy" className={styles.voice} src="/mockups/phone-chat-call.webp" alt="Voice call from OthrHalff chat" />
      <div className={styles.videoPhone}>
        <img loading="lazy" src="/landing/video-call.webp" alt="Video call preview with a self-view in the corner" />
        <span aria-hidden="true"><Mic /><PhoneOff /><Video /></span>
      </div>
    </div>
  );
}

const sampleRounds = [
  {
    options: ['I opened for a band.', 'I love 8 am lectures.', 'I ran a midnight café.'],
    lie: 1, reply: 'I’ve slept through every 8 am class.',
  },
  {
    options: ['I have a twin.', 'I DJ at campus fest.', 'I can juggle five balls.'],
    lie: 2, reply: 'I can barely juggle two deadlines.',
  },
  {
    options: ['I’ve never had chai.', 'I speak four languages.', 'I named the campus cat.'],
    lie: 0, reply: 'I’m on my third chai today.',
  },
];

function ChatDemo() {
  const [round, setRound] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const { options, lie, reply } = sampleRounds[round];
  const [solved, setSolved] = useState(false);
  const [intro, setIntro] = useState(false);
  const thread = useRef<HTMLDivElement>(null);
  const picked = guess !== null;

  useEffect(() => {
    if (!thread.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setIntro(true);
      observer.disconnect();
    }, { threshold: .35 });
    observer.observe(thread.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!picked) return;
    const wait = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 750;
    const timer = window.setTimeout(() => setSolved(true), wait);
    return () => window.clearTimeout(timer);
  }, [picked]);
  const firstOption = useRef<HTMLButtonElement>(null);

  return (
    <div ref={thread} className={styles.thread} data-intro={intro && !picked} role="group" aria-label="Try a sample chat game">
      <div className={styles.incoming}>
        <strong>Mira</strong>
        <span className={styles.dots} aria-hidden="true"><i /><i /><i /></span>
        <span className={styles.challenge}>{['Bet you can’t spot the lie.', 'Okay, try this one.', 'Last one. Ready?'][round]}</span>
      </div>
      <div className={styles.game}>
        <div className={styles.gameTitle}>
          <Gamepad2 aria-hidden="true" /> Two Truths and a Lie
        </div>
        <strong>Which one’s the lie?</strong>
        {options.map((option, index) => (
          <button key={index} type="button" ref={index === 0 ? firstOption : undefined}
            aria-disabled={picked} data-picked={guess === index}
            data-answer={solved ? (index === lie ? 'lie' : 'truth') : undefined}
            onClick={() => { if (!picked) setGuess(index); }}>
            <span>{'ABC'[index]}</span>
            {option}
            {solved && <small>{index === lie ? 'Lie' : 'True'}</small>}
          </button>
        ))}
      </div>
      <div className={styles.response} aria-live="polite" aria-atomic="true">
        {picked && !solved && <span className={styles.dots} aria-label="Mira is typing"><i /><i /><i /></span>}
        {solved && <span>{guess === lie ? 'You got me!' : 'Nope!'} {reply}</span>}
      </div>
      {solved && (
        <button className={styles.again} type="button" onClick={() => {
          setRound((round + 1) % sampleRounds.length);
          setIntro(false);
          setSolved(false);
          setGuess(null);
          firstOption.current?.focus({ preventScroll: true });
        }}>Next round <ArrowRight size={16} aria-hidden="true" /></button>
      )}
    </div>
  );
}

function ProductStory() {
  return (
    <section id="features" aria-label="Inside OthrHalff" className={styles.story}>
      <article id="feature-discover" className={`${styles.scene} ${styles.discover}`}>
        <h2>Discover &amp; match</h2>
        <div className={styles.pair} aria-hidden="true">
          <div><span>Mira</span></div>
          <div><span>Arjun</span></div>
          <b>♥</b>
        </div>
        <p>Meet a friend or <GuideLink href="/blog/how-to-find-study-partners-in-college">find a study partner</GuideLink> in Speed Discover. If you both tap the heart, you can keep chatting.</p>
      </article>

      <article id="feature-chat-messages" className={`${styles.scene} ${styles.games}`}>
        <div>
          <strong className={styles.gameLabel}>Chat &amp; built-in games</strong>
          <h2>Skip the <span>“hey”<svg aria-hidden="true" viewBox="0 0 270 84" fill="none">
            <path pathLength="1" d="M5 66Q110 32 258 14L28 76Q134 41 265 29" />
          </svg></span></h2>
          <p>Turn your <GuideLink href="/blog/how-to-text-your-college-crush-first-message-ideas">first message</GuideLink> into a game. Play <GuideLink href="/blog/how-to-make-friends-in-college-without-feeling-awkward">Two Truths and a Lie</GuideLink> with Mira.</p>
        </div>
        <ChatDemo />
      </article>

      <article id="feature-glimpse-capture" className={`${styles.scene} ${styles.snaps}`}>
        <div className={styles.collage} aria-hidden="true">
          <i /><i /><i /><i />
        </div>
        <div className={styles.snapCopy}>
          <h2>Sparx</h2>
          <p>Share the best bit of your day. Your snap <GuideLink href="/blog/zero-clout-anxiety-disappearing-stories">disappears in 24 hours</GuideLink>.</p>
        </div>
      </article>

      <article id="feature-radio" className={`${styles.scene} ${styles.fm}`}>
        <div>
          <span className={styles.broadcast}>24/7 campus radio</span>
          <h2>Sparx FM</h2>
          <p>Listen to music together, whenever. Request a song and chat while it plays.</p>
        </div>
        <div className={styles.deck}>
          <div className={styles.record} aria-hidden="true"><span>Side A</span></div>
          <img className={styles.player} src="/landing/radio-preview.webp" width="780" height="1620"
            alt="Sparx FM player preview with sample station data" loading="lazy" />
        </div>
      </article>

      <article id="feature-calls" className={`${styles.scene} ${styles.calls}`}>
        <CallArt />
        <h2>Voice &amp; video calls</h2>
        <p>Tap the phone or camera in chat to call your match. Your number stays private.</p>
      </article>
    </section>
  );
}

function JoinCampus({ onEnter }: { onEnter: () => void }) {
  return (
    <section className={styles.statement}>
      <div className={styles.spread}>
        <div>
          <h2><span>Your campus.</span> <span>Your people.</span> <span>Your pace.</span></h2>
          <p>120 campus hubs <span>·</span> 10 countries <span>·</span> Free for students 18+</p>
          <MagneticButton onClick={onEnter}>Find Your People</MagneticButton>
        </div>
        <svg viewBox="0 0 500 500" aria-hidden="true" className={styles.print}>
          <defs>
            <clipPath id="campus-ghost">
              <path fillRule="evenodd" clipRule="evenodd" d="M90 410V205a160 160 0 1 1 320 0v205q0 27-21 10l-58-51-81 71-81-71-58 51q-21 17-21-10Z M176 210a20 24 0 1 0 40 0a20 24 0 1 0-40 0 M284 210a20 24 0 1 0 40 0a20 24 0 1 0-40 0" />
            </clipPath>
          </defs>
          <g transform="rotate(13 250 250)" clipPath="url(#campus-ghost)">
            <image href="/landing/bloom.webp" width="500" height="500" />
          </g>
          <g fill="#100b16">
            <path d="M86 64Q90 117 131 120Q90 123 86 176Q82 123 41 120Q82 117 86 64M434 295Q438 343 473 347Q438 350 434 398Q430 350 395 347Q430 343 434 295"/>
            <circle cx="129" cy="68" r="7"/><circle cx="462" cy="316" r="5"/>
          </g>
        </svg>
      </div>
    </section>
  );
}

export const Landing: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, needsOnboarding, isLoading } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const onEnter = () => {
    navigate.push('/login');
    growthEvent('login_intent');
  };
  const navItems = [
    { name: 'Experience', link: '#experience' },
    { name: 'Stories', link: '/blog' },
    { name: 'Confessions', link: '/confessions' },
    { name: 'About', link: '/about' }
  ];

  // Older sign-in links can return here. Let Supabase finish reading the
  // token before navigating, even on a slow connection.
  const [isOAuthCallback, setIsOAuthCallback] = useState(false);
  useEffect(() => {
    const url = new URL(window.location.href);
    const errorRedirect = getAuthErrorRedirect(url);
    const callback = url.searchParams.has('code') || new URLSearchParams(url.hash.slice(1)).has('access_token');
    if (callback || errorRedirect) setIsOAuthCallback(true);
    if (isLoading) return;
    if (isAuthenticated) {
      navigate.replace(needsOnboarding ? '/onboarding' : '/home');
    } else if (errorRedirect || callback || isOAuthCallback) {
      navigate.replace(errorRedirect || LOGIN_CALLBACK_FAILURE);
    }
  }, [isAuthenticated, needsOnboarding, isLoading, isOAuthCallback, navigate]);
  useEffect(() => { const html = document.documentElement.style.overflow; const body = document.body.style.overflow; document.documentElement.style.overflow = 'unset'; document.body.style.overflow = 'unset'; return () => { document.documentElement.style.overflow = html; document.body.style.overflow = body; }; }, []);

  if (isOAuthCallback || (isLoading && isAuthenticated)) {
    return <LoadingState message="Signing you in..." className="bg-[#05000a] fixed inset-0 z-[999]" />;
  }

  return (
    <div className="landing-page min-h-screen overflow-x-clip bg-[#07030d] font-sans text-white selection:bg-[#F45D9B] selection:text-white">
      <style>{`
        .font-geist { font-family: Geist, ui-sans-serif, system-ui, sans-serif; }
        @media (prefers-reduced-motion: reduce) { .landing-page *, .landing-page *::before, .landing-page *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important; } }
      `}</style>
      <header className={styles.hero}>
        <div className={styles.campus} aria-hidden="true">
          <picture>
            <source media="(max-aspect-ratio: 4/5)" srcSet="/landing/sunset-mobile.webp" />
            <img src="/landing/sunset.webp" alt="" loading="eager" />
          </picture>
          <div className={styles.friends}><i /><i /></div>
          <div className={styles.petals}>
            {Array.from({ length: 9 }, (_, index) => (
              <i key={index} style={{ left: (index * 11 + 1) + '%', animationDelay: (-index * 3.7) + 's' }} />
            ))}
          </div>
        </div>

        <Navbar>
          <NavBody>
            <NavbarLogo />
            <NavItems items={navItems} />
            <div className="flex items-center gap-4">
              <NavbarButton variant="secondary" onClick={onEnter}>Log In</NavbarButton>
              <NavbarButton variant="primary" onClick={onEnter}>Sign Up</NavbarButton>
            </div>
          </NavBody>
          <MobileNav>
            <MobileNavHeader>
              <NavbarLogo />
              <MobileNavToggle isOpen={isMobileMenuOpen} onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
            </MobileNavHeader>
            <MobileNavMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)}>
              <div className="flex flex-col">
                {navItems.map((item) => (
                  <Link
                    key={item.name}
                    href={item.link}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between border-b border-white/5 py-3.5 text-base font-semibold text-white/90"
                  >
                    <span>{item.name}</span>
                    <ArrowRight className="h-4 w-4 text-[#F45D9B]" />
                  </Link>
                ))}
              </div>
              <div className="mt-3 flex flex-col gap-3">
                <NavbarButton variant="secondary" onClick={onEnter} className="w-full">Log In</NavbarButton>
                <NavbarButton variant="primary" onClick={onEnter} className="w-full">Sign Up</NavbarButton>
              </div>
            </MobileNavMenu>
          </MobileNav>
        </Navbar>

        <main className={styles.heroCopy}>
          <h1>Find your <em>people.</em></h1>
          <p>Meet, match and make plans with people on your campus.</p>
          <div className={styles.heroActions}>
            <MagneticButton onClick={onEnter}>Find Your People</MagneticButton>
            <a href="#features">Explore features <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
        </main>
      </header>
      <SkyScene />
      <ProductStory />
      <WhyOthrHalff />
      <JoinCampus onEnter={onEnter} />
      <Footer signature />
    </div>
  );
};
