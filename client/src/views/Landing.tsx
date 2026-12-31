"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter as useNavigate } from 'next/navigation';
import {
  ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Gamepad2, Ghost,
  MapPin, Menu, MessageCircle, Search, Sparkles, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LoadingState } from '../components/LoadingState';
import { Footer } from '../components/Footer';
import { growthEvent } from '../utils/growth';
import type { CampusData } from '../seo/data/campuses';
import styles from './LandingStory.module.css';

type Campus = Pick<CampusData, 'name' | 'shortName' | 'location' | 'slug' | 'country'>;

const navigation = [
  ['Campuses', '/campus'],
  ['Confessions', '/confessions'],
  ['Vibe quiz', '/vibe#quiz'],
  ['Guides', '/blog'],
];

function Header({ onEnter }: { onEnter: () => void }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header className={styles.header} onKeyDown={event => {
      if (open && event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <Link className={styles.brand} href="/" aria-label="OthrHalff home">
        <Ghost size={30} aria-hidden="true" />
        <span>Othr<b>Halff</b></span>
      </Link>
      <button type="button" className={styles.menu} ref={toggle} aria-expanded={open} aria-controls="landing-links"
        aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
      <nav id="landing-links" aria-label="Main" data-open={open}>
        {navigation.map(([label, href]) => (
          <Link key={href} href={href} prefetch={false} onClick={() => setOpen(false)}>
            {label}{href === '/vibe#quiz' && <Sparkles size={15} aria-hidden="true" />}
          </Link>
        ))}
      </nav>
      <button className={styles.login} onClick={onEnter}>Log in <ArrowUpRight size={17} aria-hidden="true" /></button>
    </header>
  );
}

const normalize = (text: string) => text.toLowerCase().normalize('NFKD').replace(/[\s.,’'()\u0300-\u036f-]/g, '');

function CampusFinder({ campuses }: { campuses: Campus[] }) {
  const picker = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const term = normalize(query);
  const matches = term ? campuses
    .filter(c => [c.shortName, c.name, c.slug, c.location, c.country].some(value => normalize(value).includes(term)))
    .sort((a, b) => Number(normalize(b.shortName) === term) - Number(normalize(a.shortName) === term))
    : campuses;
  return (
    <>
      <Link className={styles.find} href="/campus" prefetch={false} aria-haspopup="dialog" onClick={event => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !picker.current?.showModal) return;
        event.preventDefault();
        setOpen(true);
        picker.current.showModal();
        search.current?.focus();
        growthEvent('campus_finder_open');
      }}>
        <MapPin size={18} aria-hidden="true" /> Find my campus
      </Link>
      <dialog className={styles.picker} ref={picker} aria-labelledby="campus-heading"
        onClose={() => { setQuery(''); setOpen(false); }} onClick={event => {
          if (event.target === event.currentTarget) picker.current?.close();
        }}>
        <div>
          <div className={styles.pickerHeading}>
            <h2 id="campus-heading">Find your campus</h2>
            <button aria-label="Close campus search" onClick={() => picker.current?.close()}><X size={23} /></button>
          </div>
          <label className={styles.search}>
            <Search size={18} aria-hidden="true" />
            <input type="search" aria-label="Search by college or city" placeholder="College, city or country"
              ref={search} value={query} autoComplete="off" onChange={event => setQuery(event.target.value)}
              onKeyDown={event => {
                if (event.nativeEvent.isComposing) return;
                const first = results.current?.querySelector('a');
                if (event.key === 'ArrowDown') {
                  event.preventDefault();
                  first?.focus();
                }
                if (event.key === 'Enter' && term) first?.click();
              }} />
          </label>
          <p role="status">{matches.length ? `${matches.length} ${matches.length === 1 ? 'campus' : 'campuses'}` : 'No matches. Try a city or a shorter name.'}</p>
          <ul className={styles.results} key={query} ref={results}>
            {open && matches.map(c => (
              <li key={c.slug}>
                <Link href={'/campus/' + c.slug} prefetch={false} onClick={() => picker.current?.close()}>
                  <span>{c.name}<small>{c.location}</small></span><ArrowRight size={17} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/campus" prefetch={false} className={styles.textLink} onClick={() => picker.current?.close()}>
            All campus hubs <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </dialog>
    </>
  );
}

function NightSky() {
  return (
    <div className={styles.sky} aria-hidden="true">
      <div className={styles.horizon}>
        <img src="/landing/halves.webp" fetchPriority="high" width="1774" height="887" alt="" />
        <span className={styles.spark} />
      </div>
      <div className={styles.stars} />
      <i className={styles.meteor} />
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
        <strong>Mira · Sample chat</strong>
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
            onClick={() => {
              if (picked) return;
              setGuess(index);
              growthEvent('icebreaker_play');
            }}>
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

const guides = [
  ['How to find a study partner in college', '/blog/how-to-find-study-partners-in-college'],
  ['How to make friends without feeling awkward', '/blog/how-to-make-friends-in-college-without-feeling-awkward'],
  ['What to check before using OmeTV, Azar or Monkey', '/blog/random-video-chat-alternatives-ometv-azar-monkey-safety'],
  ['Omegle alternatives for college students in India', '/blog/safe-omegle-alternative-for-college-students-india'],
  ['Yik Yak vs OthrHalff for campus confessions', '/vs/yikyak'],
];

function Explore() {
  return (
    <section className={styles.explore} id="experience" aria-labelledby="explore-title">
      <div id="features">
        <h2 id="explore-title">Skip the <em>“hey”<svg aria-hidden="true" viewBox="0 0 270 84" fill="none">
          <path pathLength="1" d="M5 66Q110 32 258 14L28 76Q134 41 265 29" />
        </svg></em></h2>
        <p>OthrHalff is a social app for college students aged 18+. Start with a game in chat, compare your vibes or find out what’s happening on campus.</p>
        <div className={styles.choices}>
          <Link href="/vibe#quiz" prefetch={false}><Sparkles /><span>Take the free personality quiz<small>Eight questions. Compare with a friend.</small></span><ArrowUpRight /></Link>
          <Link href="/tea" prefetch={false}><MessageCircle /><span>Read anonymous confessions<small>Pick your college’s board.</small></span><ArrowUpRight /></Link>
          <Link href="/campus" prefetch={false}><MapPin /><span>Explore campus hubs<small>Find your university or browse by country.</small></span><ArrowUpRight /></Link>
        </div>
      </div>
      <ChatDemo />
    </section>
  );
}

function StudentGuides() {
  return (
    <section className={styles.guides} aria-labelledby="guides-heading">
      <div>
        <BookOpen size={32} aria-hidden="true" />
        <h2 id="guides-heading">Campus life,<br /><em>figured out.</em></h2>
        <Link href="/blog" className={styles.textLink} prefetch={false}>All student guides <ArrowRight size={18} /></Link>
      </div>
      <ul>
        {guides.map(([label, href]) => (
          <li key={href}><Link href={href} prefetch={false}>{label}<ArrowUpRight size={22} aria-hidden="true" /></Link></li>
        ))}
      </ul>
    </section>
  );
}

export function Landing({ campuses }: { campuses: Campus[] }) {
  const navigate = useNavigate();
  const { isAuthenticated, needsOnboarding, isLoading } = useAuth();
  const onEnter = () => {
    navigate.push('/login');
    growthEvent('login_intent');
  };
  const isOAuthCallback = typeof window !== 'undefined' && (
    window.location.hash.includes('access_token=') ||
    window.location.hash.includes('error=') ||
    window.location.search.includes('code=')
  );

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate.replace(needsOnboarding ? '/onboarding' : '/home');
    }
  }, [isAuthenticated, needsOnboarding, isLoading, navigate]);
  useEffect(() => {
    const { documentElement, body } = document;
    const htmlOverflow = documentElement.style.overflow;
    const bodyOverflow = body.style.overflow;
    documentElement.style.overflow = body.style.overflow = 'unset';
    return () => {
      documentElement.style.overflow = htmlOverflow;
      body.style.overflow = bodyOverflow;
    };
  }, []);

  useEffect(() => {
    if (isOAuthCallback && typeof window !== 'undefined') {
      const timer = setTimeout(() => {
        if (window.location.hash.includes('access_token=')) {
          window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOAuthCallback]);

  if (isOAuthCallback || (isLoading && isAuthenticated)) {
    return <LoadingState message="Signing you in..." className="bg-[#05000a] fixed inset-0 z-[999]" />;
  }

  return (
    <div className={styles.root}>
      <a className={styles.skip} href="#main">Skip to content</a>
      <Header onEnter={onEnter} />
      <main id="main">
        <section aria-labelledby="landing-title" className={styles.hero}>
          <NightSky />
          <div className={styles.intro}>
            <h1 id="landing-title">Find your <em>people.</em></h1>
            <p>Meet friends at your college, find a study partner and share anonymous campus confessions.</p>
            <div className={styles.actions}>
              <button className={styles.join} onClick={onEnter}>Join for free <ArrowRight size={19} aria-hidden="true" /></button>
              <CampusFinder campuses={campuses} />
            </div>
            <Link className={styles.quickQuiz} href="/vibe#quiz" prefetch={false}>
              <Sparkles size={16} aria-hidden="true" /> Try the vibe quiz
            </Link>
          </div>
          <a href="#experience" className={styles.down} aria-label="Try a chat game"><ArrowDown size={20} /></a>
        </section>
        <Explore />
        <StudentGuides />
        <section className={styles.close}>
          <h2>Ready to say <em>hi?</em></h2>
          <p>Try a text or video chat in Speed Discover. If you both tap the heart, you can keep talking.</p>
          <button className={styles.join} onClick={onEnter}>Join OthrHalff <ArrowRight size={19} aria-hidden="true" /></button>
        </section>
      </main>
      <Footer signature />
    </div>
  );
}
