// Run after the Next.js production build. No client scripts are executed.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { JSDOM } = require('jsdom');

const read = file => readFileSync('client/' + file, 'utf8');
const page = route => new JSDOM(read('.next/server/app/' + route + '.html')).window.document;
const sitemap = new Set(Array.from(read('public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g),
  match => new URL(match[1]).pathname));

test('homepage links to indexable guides and comparisons without hydration', () => {
  const home = page('index');
  assert.match(home.querySelector('h1').textContent, /Find your people/i);
  const links = new Set(Array.from(home.querySelectorAll('a[href]'), a => a.getAttribute('href')));
  assert.ok(links.has('/vs/yikyak'));
  assert.ok([...links].some(path => path.startsWith('/blog/')));
  for (const path of links) {
    if (!/^\/(blog|vs)\//.test(path)) continue;
    assert.ok(sitemap.has(path), path);
    const target = page(path.slice(1));
    assert.equal(target.querySelector('link[rel="canonical"]').href, 'https://www.othrhalff.in' + path);
    assert.doesNotMatch(target.querySelector('meta[name="robots"]')?.content || '', /noindex/i);
  }
});

test('campus boards describe a collection, without inventing a post', () => {
  const route = [...sitemap].find(path => /^\/tea\/[^/]+$/.test(path));
  const board = page(route.slice(1));
  const types = Array.from(board.querySelectorAll('script[type="application/ld+json"]'))
    .flatMap(script => {
      const data = JSON.parse(script.textContent);
      return data['@graph'] || data;
    }).map(item => item['@type']);
  assert.ok(types.includes('CollectionPage'));
  assert.ok(!types.includes('DiscussionForumPosting'));
  assert.ok(!types.includes('SoftwareApplication'));
});

test('crawler groups allow public share images while keeping the general API rule', () => {
  const groups = read('public/robots.txt').split(/\r?\n\s*\r?\n/).filter(group => /^User-agent:/m.test(group));
  assert.ok(groups.length);
  for (const group of groups) {
    assert.match(group, /^Disallow: \/api\/$/m);
    assert.match(group, /^Allow: \/api\/og\?$/m);
    assert.doesNotMatch(group, /^Disallow: \/(home|login)$/m);
  }
});

test('auth screens allow crawlers to see noindex and stay out of the sitemap', () => {
  for (const path of ['home', 'login']) {
    assert.ok(!sitemap.has('/' + path));
    assert.match(page(path).querySelector('meta[name="robots"]').content, /noindex/);
  }
});

test('every sitemap page has a unique title and description, one H1, and a crawlable path from home', () => {
  const { parse } = require('parse5');
  const origin = 'https://www.othrhalff.in';
  const queue = new Set(['/']);
  const titles = new Set();
  const descriptions = new Set();
  for (const path of queue) {
    const doc = parse(read('.next/server/app' + (path === '/' ? '/index' : path) + '.html'));
    let canonical, title, description, robots, headings = 0;
    function visit(node) {
      const attr = key => node.attrs?.find(a => a.name === key)?.value;
      if (node.tagName === 'h1') headings++;
      if (node.tagName === 'title') title = node.childNodes[0]?.value;
      if (node.tagName === 'meta' && attr('name') === 'description') description = attr('content');
      if (node.tagName === 'meta' && attr('name') === 'robots') robots = attr('content');
      if (node.tagName === 'link' && attr('rel') === 'canonical') canonical = attr('href');
      if (node.tagName === 'a' && attr('href')) {
        const url = new URL(attr('href'), origin + path);
        if (url.origin === origin && sitemap.has(url.pathname)) queue.add(url.pathname);
      }
      node.childNodes?.forEach(visit);
    }
    visit(doc);
    assert.equal(headings, 1, path);
    assert.equal(new URL(canonical).href, origin + path, path);
    assert.doesNotMatch(robots || '', /noindex/i, path);
    assert.ok(title && !titles.has(title), 'Missing or duplicate title on ' + path);
    assert.ok(description && !descriptions.has(description), 'Missing or duplicate description on ' + path);
    titles.add(title);
    descriptions.add(description);
  }
  assert.deepEqual([...sitemap].filter(path => !queue.has(path)), []);
});
