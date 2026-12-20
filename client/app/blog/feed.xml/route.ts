import { blogPosts } from '../../../src/data/blogPosts';

export const dynamic = 'force-static';

function escapeXml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function GET() {
  const root = 'https://www.othrhalff.in/blog';
  const items = [...blogPosts].sort((a, b) => b.publishedDate.localeCompare(a.publishedDate)).map(post => {
    const url = root + '/' + post.slug;
    return `<item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(post.excerpt)}</description>
      <category>${escapeXml(post.category)}</category>
      <pubDate>${new Date(post.publishedDate).toUTCString()}</pubDate>
    </item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>OthrHalff Journal</title>
    <link>${root}</link>
    <atom:link href="${root}/feed.xml" rel="self" type="application/rss+xml"/>
    <description>Student guides, campus stories and app comparisons.</description>
    <language>en-IN</language>
    ${items.join('\n    ')}
  </channel>
</rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
