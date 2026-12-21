import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const host = 'www.othrhalff.in';
// Only report a modification date when the source supplies one.

// 1. Campus Slugs
const campusesFilePath = path.join(__dirname, '../src/seo/data/campuses.ts');
const fileContent = fs.readFileSync(campusesFilePath, 'utf8');
const slugMatches = [...fileContent.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
const uniqueSlugs = Array.from(new Set(slugMatches));

// 2. Blog Post Slugs & Real modifiedDate
const blogFilePath = path.join(__dirname, '../src/data/blogPosts.ts');
const blogContent = fs.readFileSync(blogFilePath, 'utf8');
const blogEntries = [];
const postBlocks = blogContent.split(/\{\s*slug:/).slice(1);
postBlocks.forEach(block => {
  const slugM = block.match(/^\s*['"]([^'"]+)['"]/);
  const modM = block.match(/modifiedDate:\s*['"]([^'"]+)['"]/);
  const pubM = block.match(/publishedDate:\s*['"]([^'"]+)['"]/);
  if (slugM) {
    blogEntries.push({
      slug: slugM[1],
      lastmod: modM?.[1] ?? pubM?.[1]
    });
  }
});

// 3. Competitor Comparison Slugs (dynamically read from competitors.ts)
const competitorsFilePath = path.join(__dirname, '../src/seo/data/competitors.ts');
const competitorsContent = fs.readFileSync(competitorsFilePath, 'utf8');
const competitorSlugs = Array.from(
  new Set([...competitorsContent.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(m => m[1]))
);

// 4. Canonical MBTI Personality Compatibility Slugs (codeA <= codeB -> 136 unique unordered pairs)
const personalityCodes = [
  'infp', 'intj', 'enfp', 'infj', 'intp', 'entp', 'enfj', 'entj',
  'isfp', 'istp', 'esfp', 'estp', 'isfj', 'istj', 'esfj', 'estj'
].sort();
const compatibilitySlugs = [];
for (let i = 0; i < personalityCodes.length; i++) {
  for (let j = i; j < personalityCodes.length; j++) {
    compatibilitySlugs.push(`${personalityCodes[i]}-and-${personalityCodes[j]}`);
  }
}

const staticPages = [
  { loc: `https://${host}/`, priority: '1.0', changefreq: 'daily' },
  { loc: `https://${host}/confessions`, priority: '0.90', changefreq: 'daily' },
  { loc: `https://${host}/reddit`, priority: '0.90', changefreq: 'daily' },
  { loc: `https://${host}/vibe`, priority: '0.85', changefreq: 'weekly' },
  { loc: `https://${host}/campus`, priority: '0.90', changefreq: 'weekly' },
  { loc: `https://${host}/tea`, priority: '0.90', changefreq: 'weekly' },
  { loc: `https://${host}/vs`, priority: '0.85', changefreq: 'weekly' },
  { loc: `https://${host}/compatibility`, priority: '0.80', changefreq: 'monthly' },
  ...competitorSlugs.map(slug => ({
    loc: `https://${host}/vs/${slug}`,
    priority: slug === 'omegle' ? '0.90' : '0.85',
    changefreq: 'weekly',
  })),
  { loc: `https://${host}/blog`, priority: '0.80', changefreq: 'weekly' },
  { loc: `https://${host}/faq`, priority: '0.75', changefreq: 'monthly' },
  { loc: `https://${host}/how-verification-works`, priority: '0.70', changefreq: 'monthly' },
  { loc: `https://${host}/about`, priority: '0.70', changefreq: 'monthly' },
  { loc: `https://${host}/contact`, priority: '0.70', changefreq: 'monthly' },
  { loc: `https://${host}/safety`, priority: '0.60', changefreq: 'monthly' },
  { loc: `https://${host}/guidelines`, priority: '0.60', changefreq: 'monthly' },
  { loc: `https://${host}/terms`, priority: '0.50', changefreq: 'monthly' },
  { loc: `https://${host}/privacy`, priority: '0.50', changefreq: 'monthly' },
  { loc: `https://${host}/careers`, priority: '0.50', changefreq: 'monthly' },
  { loc: `https://${host}/team`, priority: '0.50', changefreq: 'monthly' },
];

let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

// Static Core Pages
staticPages.forEach(p => {
  xml += `  <url>\n    <loc>${p.loc}</loc>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>\n`;
});

// Blog Posts (real modifiedDate from blogPosts.ts)
blogEntries.forEach(b => {
  xml += `  <url>\n    <loc>https://${host}/blog/${b.slug}</loc>\n${b.lastmod ? '    <lastmod>' + b.lastmod + '</lastmod>\n' : ''}    <changefreq>weekly</changefreq>\n    <priority>0.85</priority>\n  </url>\n`;
});

// Campuses & Tea Hubs
uniqueSlugs.forEach(slug => {
  xml += `  <url>\n    <loc>https://${host}/campus/${slug}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.85</priority>\n  </url>\n`;
  xml += `  <url>\n    <loc>https://${host}/tea/${slug}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.85</priority>\n  </url>\n`;
});

// Public quiz result pages have permanent URLs.
personalityCodes.forEach(code => {
  xml += '  <url>\n    <loc>https://' + host + '/vibe/' + code + '</loc>\n  </url>\n';
});

// Canonical Personality Compatibility Pairings (136 unordered pairs)
compatibilitySlugs.forEach(slug => {
  xml += `  <url>\n    <loc>https://${host}/compatibility/${slug}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.65</priority>\n  </url>\n`;
});

xml += `</urlset>\n`;

const sitemapPath = path.join(__dirname, '../public/sitemap.xml');
fs.writeFileSync(sitemapPath, xml, 'utf8');

const totalUrls = staticPages.length + blogEntries.length + (uniqueSlugs.length * 2) + compatibilitySlugs.length + personalityCodes.length;
console.log(`✓ Successfully generated sitemap.xml with ${totalUrls} URLs! (Static: ${staticPages.length}, Blogs: ${blogEntries.length}, Campuses: ${uniqueSlugs.length * 2}, Compatibility: ${compatibilitySlugs.length}, Types: ${personalityCodes.length})`);
