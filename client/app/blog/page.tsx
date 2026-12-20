import { Metadata } from 'next';
import { blogPosts } from '../../src/data/blogPosts';
import { Blog } from '../../src/views/Blog';

export const metadata: Metadata = {
  title: 'College Life Guides, Student Apps and Campus Confessions',
  description: 'Find a study partner, meet students in India, explore personality types and compare apps including Yik Yak, Fizz, Discord and OthrHalff.',
  alternates: {
    canonical: '/blog',
    types: { 'application/rss+xml': '/blog/feed.xml' },
  },
  openGraph: {
    title: 'College Life Guides, Student Apps and Campus Confessions',
    description: 'Find a study partner, meet students in India, explore personality types and compare apps including Yik Yak, Fizz, Discord and OthrHalff.',
    url: 'https://www.othrhalff.in/blog',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'College Life Guides, Student Apps and Campus Confessions',
    description: 'Find a study partner, meet students in India, explore personality types and compare apps including Yik Yak, Fizz, Discord and OthrHalff.',
    images: ['https://www.othrhalff.in/og-image.webp'],
  },
};

export default function Page() {
  const posts = blogPosts.map(({ content, faqs, ...preview }) => preview);
  const collection = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    url: 'https://www.othrhalff.in/blog',
    name: metadata.title,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: posts.length,
      itemListElement: [...posts].sort((a, b) => b.publishedDate.localeCompare(a.publishedDate))
        .map((post, index) => ({
          '@type': 'ListItem', position: index + 1, name: post.title,
          url: 'https://www.othrhalff.in/blog/' + post.slug
        }))
    }
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collection).replace(/</g, '\\u003c') }} />
      <Blog posts={posts} />
    </>
  );
}
