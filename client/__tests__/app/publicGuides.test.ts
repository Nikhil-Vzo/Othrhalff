import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { blogPosts } from '../../src/data/blogPosts';
import { competitorList } from '../../src/seo/data/competitors';
import { readingLinks } from '../../src/data/readingLinks';

const publicDir = join(__dirname, '../../public');
const sitemap = readFileSync(join(publicDir, 'sitemap.xml'), 'utf8');
const posts = new Set(blogPosts.map(p => p.slug));
const apps = new Set(competitorList.map(c => c.slug));

test('published guides have distinct metadata, share images and sitemap entries', () => {
  const pages = [
    ...blogPosts.map(p => ({ url: '/blog/' + p.slug, title: p.metaTitle, description: p.metaDescription, image: p.featuredImage })),
    ...competitorList.map(c => ({ url: '/vs/' + c.slug, title: c.title, description: c.summary, image: '/blog/covers/' + c.slug + '.png' }))
  ];
  for (const field of ['url', 'title', 'description', 'image'] as const) {
    expect(new Set(pages.map(p => p[field])).size).toBe(pages.length);
  }
  for (const page of pages) {
    expect(existsSync(join(publicDir, page.image))).toBe(true);
    expect(sitemap.split('<loc>https://www.othrhalff.in' + page.url + '</loc>')).toHaveLength(2);
  }
});

test('reading suggestions, app comparisons and sources lead to real entries', () => {
  for (const slug of Array.from(posts)) {
    const links = readingLinks[slug];
    expect(links.related).not.toContain(slug);
    expect(links.related.every(target => posts.has(target))).toBe(true);
    for (const code of links.compare ?? []) expect(apps.has(code)).toBe(true);
  }
  for (const app of competitorList) {
    expect(app.guides.every(slug => posts.has(slug))).toBe(true);
    expect(app.source[1]).toMatch(/^https:\/\//);
    expect(Object.values(readingLinks).some(guide => guide.compare?.includes(app.slug))).toBe(true);
  }
});

test('Yik Yak and Fizz each have their own comparison and both are linked from the alternatives guide', () => {
  expect(competitorList.find(c => c.slug === 'yikyak')?.name).toBe('Yik Yak');
  expect(competitorList.find(c => c.slug === 'fizz')?.name).toBe('Fizz');
  expect(readingLinks['yik-yak-and-fizz-alternatives-for-college-students'].compare)
    .toEqual(expect.arrayContaining(['yikyak', 'fizz']));
});
