import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const host = 'https://www.othrhalff.in';

// Parse campuses.ts
const campusesSrc = fs.readFileSync(path.join(__dirname, '../src/seo/data/campuses.ts'), 'utf8');
const campusBlocks = campusesSrc.split(/\{\s*slug:\s*'/).slice(1);
const campuses = campusBlocks.map((b) => {
  const slug = (b.match(/^([^']+)'/) || [])[1];
  const name = (b.match(/name:\s*'([^']+)'/) || [])[1];
  const shortName = (b.match(/shortName:\s*'([^']+)'/) || [])[1];
  const location = (b.match(/location:\s*'([^']+)'/) || [])[1];
  const country = (b.match(/country:\s*'([^']+)'/) || [])[1];
  return slug && name ? { slug, name, shortName: shortName || name, location, country } : null;
}).filter(Boolean);

// Parse competitors.ts
const compSrc = fs.readFileSync(path.join(__dirname, '../src/seo/data/competitors.ts'), 'utf8');
const compBlocks = compSrc.split(/\{\s*slug:\s*'/).slice(1);
const competitors = compBlocks.map((b) => {
  const slug = (b.match(/^([^']+)'/) || [])[1];
  const name = (b.match(/name:\s*'([^']+)'/) || [])[1];
  const summary = b.match(/summary:\s*(['"])(.*?)\1\s*,/s)?.[2];
  if (slug && name && !summary) throw new Error('Missing summary for ' + slug);
  return slug && name ? { slug, name, summary: summary || '' } : null;
}).filter(Boolean);

// Parse blogPosts.ts
const blogSrc = fs.readFileSync(path.join(__dirname, '../src/data/blogPosts.ts'), 'utf8');
const blogBlocks = blogSrc.split(/\{\s*slug:\s*'/).slice(1);
const posts = blogBlocks.map((b) => {
  const slug = (b.match(/^([^']+)'/) || [])[1];
  const title = (b.match(/title:\s*'([^']+)'/) || [])[1];
  const metaDescription = (b.match(/metaDescription:\s*'([^']+)'/) || [])[1];
  const category = (b.match(/category:\s*'([^']+)'/) || [])[1];
  return slug && title ? { slug, title, metaDescription: metaDescription || '', category: category || '' } : null;
}).filter(Boolean);

// Parse personalityTypes.ts
const ptSrc = fs.readFileSync(path.join(__dirname, '../src/seo/data/personalityTypes.ts'), 'utf8');
const ptBlocks = ptSrc.split(/\{\s*code:\s*'/).slice(1);
const types = ptBlocks.map((b) => {
  const code = (b.match(/^([A-Z]{4})'/) || [])[1];
  const name = (b.match(/name:\s*'([^']+)'/) || [])[1];
  const tagline = (b.match(/tagline:\s*'([^']+)'/) || [])[1];
  return code && name ? { code, name, tagline: tagline || '' } : null;
}).filter(Boolean);

const byCountry = new Map();
for (const c of campuses) {
  const list = byCountry.get(c.country) || [];
  list.push(c);
  byCountry.set(c.country, list);
}

const lines = [
  '# Othrhalff — Full Machine-Readable Reference',
  '',
  `> Othrhalff (${host}) is a campus-focused web community covering ${campuses.length} university hubs across ${byCountry.size} countries, ${campuses.length} anonymous campus confession boards, ${competitors.length} app comparisons, ${types.length} personality archetypes (136 canonical compatibility pairs), and ${posts.length} student guides.`,
  '',
  '## Platform Facts',
  '- Audience: University and college students (18+).',
  '- Sign-in: Google or email magic link (no .edu-only restriction). Public pages require no sign-in.',
  '- Anonymous confessions: Public display name and avatar are hidden on feed posts; moderation and reporting tools are provided.',
  '- Disclaimer: The campus archetype quiz and compatibility guides are informal reflection tools, independent of the official MBTI assessment.',
  `- Sitemap: ${host}/sitemap.xml`,
  `- RSS Feed: ${host}/blog/feed.xml`,
  `- Curated Summary: ${host}/llms.txt`,
  `- Student Q&A: ${host}/reddit`,
  '',
  `## App Comparisons (${competitors.length})`,
  ...competitors.map((c) => `- [Othrhalff vs ${c.name}](${host}/vs/${c.slug}): ${c.summary}`),
  '',
  `## Campus Personality Archetypes (${types.length})`,
  ...types.map((t) => `- [${t.code} — ${t.name}](${host}/vibe/${t.code.toLowerCase()}): ${t.tagline}`),
  '',
  `## Student Guides & Blog (${posts.length})`,
  ...posts.map((p) => `- [${p.title}](${host}/blog/${p.slug}) (${p.category}): ${p.metaDescription}`),
  '',
  `## University Campus Hubs & Confession Boards (${campuses.length})`,
];

for (const [country, list] of byCountry.entries()) {
  lines.push('', `### ${country} (${list.length})`);
  for (const c of list) {
    lines.push(`- ${c.name} (${c.location}): [Hub](${host}/campus/${c.slug}) | [Confessions](${host}/tea/${c.slug})`);
  }
}

lines.push('');
const outPath = path.join(__dirname, '../public/llms-full.txt');
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Generated llms-full.txt: ${campuses.length} campuses, ${competitors.length} comparisons, ${types.length} archetypes, ${posts.length} guides.`);
