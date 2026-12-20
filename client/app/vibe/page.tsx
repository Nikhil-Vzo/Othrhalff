import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { ViralArchetypeQuiz } from '../../src/components/ViralArchetypeQuiz';
import { personalityTypes } from '../../src/seo/data/personalityTypes';
import { blogPosts } from '../../src/data/blogPosts';
import css from './vibe.module.css';

const title = 'Free College Personality Quiz – Find Your Campus Archetype';
const description = 'Answer four campus questions to find your personality type. Explore all 16 archetypes, friendship ideas and study habits. No sign-in required.';
const url = 'https://www.othrhalff.in/vibe';
const images = ['/vibe-art/quiz.png'];
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: 'website', images },
  twitter: { card: 'summary_large_image', title, description, images }
};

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
      <section className={css.hero}>
        <div className={css.intro}>
          <div className={css.blooms} aria-hidden="true">
            {['infp','istp','enfp'].map(code => <img key={code} width="58" height="58" alt="" src={'/vibe-art/' + code + '.svg'}/>)}
          </div>
          <h1>Find your <em>campus type.</em></h1>
          <p>Four choices about life at college. Discover how you recharge, make friends and work with others.</p>
          <a href="#types">Explore all 16 personalities <ArrowUpRight size={16}/></a>
        </div>
        <ViralArchetypeQuiz />
      </section>
      <p className={css.note}>Free to play, no sign-in. Each choice gives you one letter. This informal quiz is independent of the official MBTI assessment.</p>
      <section id="types" className={css.section}>
        <h2>16 campus archetypes</h2>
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
    </>
  );
}
