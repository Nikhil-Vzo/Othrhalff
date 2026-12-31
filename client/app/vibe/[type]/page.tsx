import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ShareType } from '../../../src/components/ViralArchetypeQuiz';
import { personalityTypes } from '../../../src/seo/data/personalityTypes';
import { stories } from '../../../src/seo/data/campusStories';
import { compatibilitySlug } from '../../../src/seo/compatibility';
import { blogPosts } from '../../../src/data/blogPosts';
import css from '../vibe.module.css';

type Props = { params: { type: string } };
export const dynamicParams = false;
export function generateStaticParams() {
  return personalityTypes.map(({ code }) => ({ type: code.toLowerCase() }));
}

function getType(slug: string) {
  const type = personalityTypes.find(t => t.code.toLowerCase() === slug);
  if (!type) notFound();
  const story = stories[type.code];
  const url = 'https://www.othrhalff.in/vibe/' + slug;
  const title = type.code + ' in College – Friends, Study Habits & Compatibility';
  const description = `How can an ${type.code} make friends in college? ${story.friends.split('. ')[0]}. Explore study habits and compatibility.`;
  return { type, story, title, description, url };
}

export function generateMetadata({ params }: Props): Metadata {
  const { title, description, url } = getType(params.type);
  const images = ['/vibe-art/' + params.type + '.png'];
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, images, type: 'article' },
    twitter: { card: 'summary_large_image', title, description, images }
  };
}

const letters: Record<string, string> = {
  I: 'quiet time', E: 'company', S: 'concrete details', N: 'possibilities',
  T: 'logical criteria', F: 'personal values', J: 'a settled plan', P: 'room to improvise'
};

export default function TypePage({ params }: Props) {
  const { type, story, title, description, url } = getType(params.type);
  const guide = blogPosts.find(p => p.slug === story.guide)!;
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Campus personality quiz', item: 'https://www.othrhalff.in/vibe' },
      { '@type': 'ListItem', position: 2, name: type.code, item: url }
    ]
  };
  const article = {
    '@context': 'https://schema.org', '@type': 'Article', headline: title, description,
    image: 'https://www.othrhalff.in/vibe-art/' + params.type + '.png', mainEntityOfPage: url,
    author: { '@type': 'Organization', name: 'OthrHalff', url: 'https://www.othrhalff.in/' }
  };
  return (
    <article className={css.article}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumb, article]) }} />
      <Link href="/vibe#types"><ArrowLeft size={16} /> All 16 personalities</Link>
      <div className={css.title}>
        <img width="155" height="155" src={'/vibe-art/' + params.type + '.svg'} alt="" />
        <h1><strong className="block mb-2">{type.code} in college</strong> {type.name}</h1>
      </div>
      <p className={css.scene}>{story.scene}</p>
      <div className={css.links}>
        <Link className={css.primary} href="/vibe#quiz">Take the quiz <ArrowRight size={16}/></Link>
        <ShareType code={type.code} />
      </div>
      <h2>What does {type.code} mean?</h2>
      <p>In our campus quiz, {type.code} stands for a preference for {type.code.split('').map(l => letters[l]).slice(0,3).join(', ')} and {letters[type.code[3]]}. Treat the result as a starting point. You can have different habits with different people.</p>
      <h2>Making friends on campus</h2>
      <p>{story.friends}</p>
      <blockquote>“{story.invitation}”</blockquote>
      <h2>{type.code} study habits</h2>
      <p>{story.study}</p>
      <Link href="/blog/how-to-find-study-partners-in-college">How to ask a classmate to study together <ArrowRight size={16}/></Link>
      <h2>{type.code} compatibility</h2>
      <p>Compare communication habits with a friend. Use each pairing to pick a question to ask each other.</p>
      <div className={css.pairs}>
        {type.bestMatches.map(code => <Link key={code} href={'/compatibility/' + compatibilitySlug(type.code, code)}>{type.code} &amp; {code}</Link>)}
      </div>
      <Link href="/compatibility">Compare another pair <ArrowRight size={16}/></Link>
      <section className={css.section}>
        <h2>Read next</h2>
        {(type.code === 'INFJ' || type.code === 'INFP') && (
          <p><Link href="/blog/infj-vs-infp-college-friendships">INFJ vs INFP in college friendships <ArrowRight size={18}/></Link></p>
        )}
        <Link href={'/blog/' + guide.slug}>{guide.title} <ArrowRight size={18}/></Link>
        <div className={css.links}><Link href="/vibe#guides">All personality guides</Link><Link href={'/login?archetype=' + type.code}>Join OthrHalff</Link></div>
      </section>
    </article>
  );
}
