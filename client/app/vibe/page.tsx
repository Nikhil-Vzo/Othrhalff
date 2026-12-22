import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { ViralArchetypeQuiz } from '../../src/components/ViralArchetypeQuiz';
import { personalityTypes } from '../../src/seo/data/personalityTypes';
import { blogPosts } from '../../src/data/blogPosts';
import css from './vibe.module.css';

const title = 'College Personality Quiz & Friend Compatibility';
const description = 'Find your campus archetype with 12 free questions. Compare personality types with a friend and explore partner compatibility across 16 types. No login needed.';
const url = 'https://www.othrhalff.in/vibe';
const images = ['/vibe-art/quiz.png'];
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: 'website', images },
  twitter: { card: 'summary_large_image', title, description, images }
};

const faqs = [
  ['How does the college personality quiz work?', 'You answer 12 questions about everyday campus situations. Three questions each explore social energy, attention, decisions and plans. The preference you choose at least twice in each group gives you one letter of your four-letter archetype.'],
  ['Can I compare my personality type with a friend?', 'Yes. Choose two types in the friend comparison, or answer the quiz in turns on one device. You’ll see where you agree, where you differ and a practical suggestion for each preference.'],
  ['What kind of partner suits my archetype?', 'Your result describes communication habits and qualities to look for in a friend or partner. Explore the suggested pairings and talk about what you both need. No type guarantees a good match.'],
  ['Do I need an account?', 'The quiz, comparisons and all 16 guides are free without signing in. This browser can remember your own result. Your friend’s answers are cleared when you reload the page.'],
  ['Is this the official MBTI assessment?', 'No. Vibe is an independent, informal quiz for college students. It uses familiar four-letter labels for self-reflection.']
];

export default function VibePage() {
  const guides = blogPosts.filter(post => post.category === 'Personality');
  const list = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: 'Campus personality types',
    itemListElement: personalityTypes.map((type, i) => ({
      '@type': 'ListItem', position: i + 1, url: url + '/' + type.code.toLowerCase(), name: type.code + ' ' + type.name
    }))
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(list) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Vibe by OthrHalff',
        url, description, applicationCategory: 'LifestyleApplication', operatingSystem: 'Web',
        isAccessibleForFree: true, image: new URL(images[0], url).href
      }) }} />
      <ViralArchetypeQuiz />
      <p className={css.note}>Free to play without signing in. This informal quiz is independent of the official MBTI assessment.</p>
      <section id="types" className={css.section}>
        <h2>16 campus archetypes</h2>
        <Link className={css.compareLink} href="/compatibility">Explore all 136 pairings <ArrowUpRight size={16}/></Link>
        <div className={css.directory}>
          {personalityTypes.map(type => (
            <Link key={type.code} href={'/vibe/' + type.code.toLowerCase()} prefetch={false}>
              <img src={'/vibe-art/' + type.code.toLowerCase() + '.svg'} alt="" width="56" height="56" />
              <span><strong>{type.code}</strong><small>{type.name}</small></span>
            </Link>
          ))}
        </div>
      </section>
      <section id="guides" className={css.section}>
        <h2>Personality guides for college life</h2>
        <div className={css.guides}>
          {guides.map(post => (
            <Link key={post.slug} href={'/blog/' + post.slug} prefetch={false}>
              <img width="90" height="68" loading="lazy" src={post.featuredImage} alt=""/>
              <span><strong>{post.title}</strong><small>{post.readTime}</small></span>
              <ArrowUpRight size={18} />
            </Link>
          ))}
        </div>
      </section>
      <section id="faq" className={css.section}>
        <h2>About the personality quiz</h2>
        {faqs.map(([question, answer]) => <details key={question} className={css.answers}>
          <summary>{question}</summary><p>{answer}</p>
        </details>)}
      </section>
    </>
  );
}
