import Link from 'next/link';
import { Ghost } from 'lucide-react';
import { Footer } from '../../src/components/Footer';
import css from './vibe.module.css';

export default function VibeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={css.page}>
      <header className={css.header}>
        <Link href="/" className={css.brand}><Ghost size={22} />OthrHalff</Link>
        <nav aria-label="Campus guides">
          <Link href="/blog">Blog</Link>
          <Link href="/compatibility">Compatibility</Link>
          <Link href="/login">Sign in</Link>
        </nav>
      </header>
      <main className={css.main}>{children}</main>
      <Footer />
    </div>
  );
}
