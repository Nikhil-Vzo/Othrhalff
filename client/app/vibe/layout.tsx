import Link from 'next/link';
import { Ghost } from 'lucide-react';
import css from './vibe.module.css';

export default function VibeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={css.page}>
      <header className={css.header}>
        <Link href="/vibe" className={css.brand}><Ghost size={22} />Vibe</Link>
        <nav aria-label="Vibe">
          <Link href="/vibe#quiz">Quiz</Link>
          <Link href="/vibe#compare">Compare</Link>
          <Link href="/vibe#types">Types</Link>
          <Link href="/vibe#guides">Guides</Link>
          <Link href="/login">Sign in</Link>
        </nav>
      </header>
      <main className={css.main}>{children}</main>
      <footer className={css.footer}>
        <Link href="/">Vibe by OthrHalff</Link>
        <Link href="/vibe#faq">FAQ</Link>
        <Link href="/compatibility">Compatibility</Link>
        <Link href="/privacy">Privacy</Link>
      </footer>
    </div>
  );
}
