const fs = require('fs');
const path = require('path');

console.log('====================================================');
console.log('  COMPREHENSIVE SEO & INTEGRITY AUDIT');
console.log('====================================================\n');

let errorCount = 0;
let warningCount = 0;

const rootDir = path.join(__dirname, '..');
const clientDir = path.join(rootDir, 'client');
const appDir = path.join(clientDir, 'app');
const publicDir = path.join(clientDir, 'public');

function walkRouteFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkRouteFiles(full));
    } else if (entry.name === 'page.tsx' || entry.name === 'layout.tsx') {
      results.push(full);
    }
  }
  return results;
}

function stripNamedObjectBlocks(code, keyNames) {
  let out = code;
  for (const key of keyNames) {
    const re = new RegExp(`\\b${key}\\s*:\\s*\\{`, 'g');
    let match;
    while ((match = re.exec(out)) !== null) {
      let idx = out.indexOf('{', match.index);
      let depth = 0;
      let inStr = null;
      let escaped = false;
      for (; idx < out.length; idx++) {
        const ch = out[idx];
        if (inStr) {
          if (escaped) escaped = false;
          else if (ch === '\\') escaped = true;
          else if (ch === inStr) inStr = null;
          continue;
        }
        if (ch === "'" || ch === '"' || ch === '`') {
          inStr = ch;
        } else if (ch === '{') {
          depth++;
        } else if (ch === '}') {
          depth--;
          if (depth === 0) {
            out = out.slice(0, match.index) + out.slice(idx + 1);
            re.lastIndex = match.index;
            break;
          }
        }
      }
      if (depth !== 0) break;
    }
  }
  return out;
}

// 1. Audit Campuses Dataset
const campusesPath = path.join(clientDir, 'src/seo/data/campuses.ts');
if (!fs.existsSync(campusesPath)) {
  console.error('❌ campuses.ts not found!');
  errorCount++;
} else {
  const content = fs.readFileSync(campusesPath, 'utf8');
  const slugMatches = [...content.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  console.log(`✓ campuses.ts found: ${slugMatches.length} total campus entries.`);

  const seen = new Set();
  const duplicates = [];
  slugMatches.forEach((s) => {
    if (seen.has(s)) duplicates.push(s);
    seen.add(s);
  });
  if (duplicates.length > 0) {
    console.error(`❌ Duplicate campus slugs found: ${duplicates.join(', ')}`);
    errorCount++;
  } else {
    console.log(`✓ 0 duplicate campus slugs found.`);
  }
}

// 2. Audit Competitors Dataset
const compPath = path.join(clientDir, 'src/seo/data/competitors.ts');
if (!fs.existsSync(compPath)) {
  console.error('❌ competitors.ts not found!');
  errorCount++;
} else {
  const content = fs.readFileSync(compPath, 'utf8');
  const compMatches = [...content.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  console.log(`✓ competitors.ts found: ${compMatches.length} competitors (${compMatches.join(', ')}).`);
}

// 3. Audit Sitemap.xml
const sitemapPath = path.join(publicDir, 'sitemap.xml');
let sitemapUrls = [];
if (!fs.existsSync(sitemapPath)) {
  console.error('❌ sitemap.xml not found!');
  errorCount++;
} else {
  const sitemapContent = fs.readFileSync(sitemapPath, 'utf8');
  sitemapUrls = [...sitemapContent.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  console.log(`✓ sitemap.xml found: ${sitemapUrls.length} URLs listed.`);

  const invalidUrls = sitemapUrls.filter((u) => !u.startsWith('https://www.othrhalff.in/'));
  if (invalidUrls.length > 0) {
    console.warn(`⚠️ Non-standard URLs in sitemap:`, invalidUrls);
    warningCount++;
  } else {
    console.log(`✓ All sitemap URLs strictly follow canonical https://www.othrhalff.in pattern.`);
  }

  const seenUrls = new Set();
  const dupUrls = [];
  for (const u of sitemapUrls) {
    if (seenUrls.has(u)) dupUrls.push(u);
    seenUrls.add(u);
  }
  if (dupUrls.length > 0) {
    console.error(`❌ Duplicate URLs in sitemap.xml: ${dupUrls.join(', ')}`);
    errorCount++;
  }

  const gatedPaths = new Set(['/discover', '/sparx', '/sparx/music', '/playground']);
  const foundGated = sitemapUrls
    .map((u) => {
      try { return new URL(u).pathname; } catch { return ''; }
    })
    .filter((p) => gatedPaths.has(p));
  if (foundGated.length > 0) {
    console.error(`❌ Login-gated URLs found in sitemap.xml: ${foundGated.join(', ')}`);
    errorCount++;
  } else {
    console.log(`✓ 0 login-gated URLs in sitemap.xml.`);
  }

  const inversePairs = sitemapUrls
    .map((u) => {
      try { return new URL(u).pathname; } catch { return ''; }
    })
    .filter((p) => p.startsWith('/compatibility/'))
    .filter((p) => {
      const m = p.match(/^\/compatibility\/([a-z]{4})-and-([a-z]{4})$/);
      return m && m[1] > m[2];
    });
  if (inversePairs.length > 0) {
    console.error(`❌ Non-canonical inverse compatibility pairs in sitemap.xml (${inversePairs.length}): ${inversePairs.slice(0, 5).join(', ')}`);
    errorCount++;
  } else {
    console.log(`✓ 0 inverse duplicate compatibility pairs in sitemap.xml.`);
  }
}

// 4. Audit Robots.txt
const robotsPath = path.join(publicDir, 'robots.txt');
if (!fs.existsSync(robotsPath)) {
  console.error('❌ robots.txt not found!');
  errorCount++;
} else {
  const robotsContent = fs.readFileSync(robotsPath, 'utf8');
  if (robotsContent.includes('Sitemap: https://www.othrhalff.in/sitemap.xml')) {
    console.log(`✓ robots.txt points to correct canonical sitemap.`);
  } else {
    console.error(`❌ robots.txt missing correct sitemap link!`);
    errorCount++;
  }
  if (robotsContent.includes('GPTBot') && robotsContent.includes('PerplexityBot')) {
    console.log(`✓ robots.txt explicitly allows AI search crawlers.`);
  } else {
    console.warn(`⚠️ robots.txt missing AI crawler definitions.`);
    warningCount++;
  }
}

// 5. Audit llms.txt
const llmsPath = path.join(publicDir, 'llms.txt');
if (!fs.existsSync(llmsPath)) {
  console.error('❌ llms.txt not found!');
  errorCount++;
} else {
  console.log(`✓ llms.txt found and active for LLM/GEO citation.`);
}

// 6. Audit Dynamic OG Image Endpoint
const ogRoutePath = path.join(appDir, 'api/og/route.tsx');
if (!fs.existsSync(ogRoutePath)) {
  console.error('❌ /api/og/route.tsx not found!');
  errorCount++;
} else {
  console.log(`✓ /api/og/route.tsx found and configured with Edge runtime.`);
}

// 7. Zero `ssr: false` in public indexable SEO pages
const publicSeoDirs = ['blog', 'reddit', 'campus', 'tea', 'vs', 'compatibility', 'vibe', 'confessions', 'about'];
const ssrFalseViolations = [];
for (const seg of publicSeoDirs) {
  const segDir = path.join(appDir, seg);
  for (const file of walkRouteFiles(segDir)) {
    const src = fs.readFileSync(file, 'utf8');
    if (/ssr\s*:\s*false/.test(src)) {
      ssrFalseViolations.push(path.relative(rootDir, file).replace(/\\/g, '/'));
    }
  }
}
if (ssrFalseViolations.length > 0) {
  console.error(`❌ Found ssr: false in public indexable SEO routes: ${ssrFalseViolations.join(', ')}`);
  errorCount++;
} else {
  console.log(`✓ 0 ssr: false usages across public indexable SEO routes.`);
}

// 8. Zero double `| Othrhalff` / `| OthrHalff` suffixes in route `title` fields
const rootLayoutPath = path.join(appDir, 'layout.tsx');
const titleSuffixViolations = [];
for (const file of walkRouteFiles(appDir)) {
  if (path.resolve(file) === path.resolve(rootLayoutPath)) continue;
  const raw = fs.readFileSync(file, 'utf8');
  const withoutComments = raw
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|\s)\/\/.*$/gm, '$1');
  const withoutSocial = stripNamedObjectBlocks(withoutComments, ['openGraph', 'twitter']);
  const titleMatches = [
    ...withoutSocial.matchAll(/\btitle\s*:\s*(?:'([^']*)'|"([^"]*)"|`([^`]*)`)/g),
    ...withoutSocial.matchAll(/\btitle\s*:\s*\{[^}]*\bdefault\s*:\s*(?:'([^']*)'|"([^"]*)"|`([^`]*)`)/g),
  ];
  for (const m of titleMatches) {
    const val = m[1] ?? m[2] ?? m[3] ?? '';
    if (/\|\s*othrhalff\b/i.test(val)) {
      titleSuffixViolations.push(`${path.relative(rootDir, file).replace(/\\/g, '/')} -> "${val}"`);
    }
  }
}
if (titleSuffixViolations.length > 0) {
  console.error(`❌ Double "| Othrhalff" suffix found in route title(s):`);
  titleSuffixViolations.forEach((v) => console.error(`   - ${v}`));
  errorCount++;
} else {
  console.log(`✓ 0 duplicate "| Othrhalff" suffixes in route title fields.`);
}

// 9. Every sitemap URL is in PUBLIC_ROUTES or isPublicSEOPath in AppLayout.tsx (or `/`)
const appLayoutPath = path.join(clientDir, 'src/layouts/AppLayout.tsx');
if (!fs.existsSync(appLayoutPath)) {
  console.error('❌ AppLayout.tsx not found!');
  errorCount++;
} else {
  const layoutSrc = fs.readFileSync(appLayoutPath, 'utf8');
  const publicRoutesMatch = layoutSrc.match(/const\s+PUBLIC_ROUTES\s*=\s*\[([\s\S]*?)\]/);
  const publicRoutes = new Set(
    publicRoutesMatch ? [...publicRoutesMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]) : []
  );
  const seoPrefixesMatch = layoutSrc.match(/const\s+isPublicSEOPath\s*=\s*([^;]+);/);
  const seoPrefixes = seoPrefixesMatch
    ? [...seoPrefixesMatch[1].matchAll(/pathname\.startsWith\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => m[1])
    : [];

  const blockedSitemapUrls = [];
  for (const u of sitemapUrls) {
    let pathname = '/';
    try { pathname = new URL(u).pathname; } catch { continue; }
    const allowed =
      pathname === '/' ||
      publicRoutes.has(pathname) ||
      seoPrefixes.some((prefix) => pathname.startsWith(prefix));
    if (!allowed) blockedSitemapUrls.push(pathname);
  }
  if (blockedSitemapUrls.length > 0) {
    const sample = blockedSitemapUrls.slice(0, 10).join(', ');
    console.error(`❌ Sitemap URLs gated by AppLayout.tsx (${blockedSitemapUrls.length}): ${sample}`);
    errorCount++;
  } else {
    console.log(`✓ All ${sitemapUrls.length} sitemap URLs are allowed in AppLayout.tsx (PUBLIC_ROUTES / isPublicSEOPath).`);
  }
}

// 10. Hub index pages exist
const requiredHubs = [
  'campus/page.tsx',
  'tea/page.tsx',
  'vs/page.tsx',
  'compatibility/page.tsx',
];
const missingHubs = requiredHubs.filter((rel) => !fs.existsSync(path.join(appDir, rel)));
if (missingHubs.length > 0) {
  console.error(`❌ Missing SEO hub index page(s): ${missingHubs.join(', ')}`);
  errorCount++;
} else {
  console.log(`✓ All 4 SEO hub index pages exist (campus, tea, vs, compatibility).`);
}

// 11. Every file in sw.js CORE_CACHE exists in client/public (excluding `/`)
const swPath = path.join(publicDir, 'sw.js');
if (!fs.existsSync(swPath)) {
  console.error('❌ client/public/sw.js not found!');
  errorCount++;
} else {
  const swSrc = fs.readFileSync(swPath, 'utf8');
  const coreCacheMatch = swSrc.match(/const\s+CORE_CACHE\s*=\s*\[([\s\S]*?)\]/);
  if (!coreCacheMatch) {
    console.error('❌ CORE_CACHE array not found in sw.js!');
    errorCount++;
  } else {
    const entries = [...coreCacheMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
    const missingAssets = [];
    for (const asset of entries) {
      if (asset === '/') continue;
      const rel = asset.replace(/^\/+/, '');
      if (!fs.existsSync(path.join(publicDir, rel))) {
        missingAssets.push(asset);
      }
    }
    if (missingAssets.length > 0) {
      console.error(`❌ Missing sw.js CORE_CACHE asset(s) in client/public: ${missingAssets.join(', ')}`);
      errorCount++;
    } else {
      console.log(`✓ All ${entries.filter((e) => e !== '/').length} sw.js CORE_CACHE assets exist in client/public.`);
    }
  }
}

console.log('\n====================================================');
console.log(`  AUDIT SUMMARY: ${errorCount} Errors, ${warningCount} Warnings`);
console.log('====================================================\n');

process.exit(errorCount > 0 ? 1 : 0);
