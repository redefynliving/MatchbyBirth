const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const root = path.resolve(__dirname, '..');
const load = (rel) => import(pathToFileURL(path.join(root, rel)));
const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const redirects = new Map(vercel.redirects.filter((r) => !r.has).map((r) => [r.source, r]));

async function livePaths() {
  const { default: posts } = await load('apps/web/src/data/posts/index.js');
  const { generateSitemapXml } = await load('apps/web/tools/generate-sitemap.js');
  const sitemap = generateSitemapXml();
  const paths = new Set([...sitemap.matchAll(/<loc>https:\/\/matchbybirth\.com([^<]*)<\/loc>/g)].map((m) => m[1] || '/'));
  for (const post of posts) paths.add(`/blog/${post.slug}`);
  ['/how-it-works', '/tools/team-compatibility', '/'].forEach((p) => paths.add(p));
  return { posts, sitemap, paths };
}

test('kept blog set is 30-60 unique posts with no retired slugs', async () => {
  const { posts } = await livePaths();
  const { RETIRED_POSTS } = await load('apps/web/src/data/posts/retired-posts.js');
  const slugs = posts.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length, 'duplicate slugs');
  assert.ok(slugs.length >= 30 && slugs.length <= 60, `kept ${slugs.length}`);
  for (const slug of slugs) assert.equal(RETIRED_POSTS[slug], undefined, `${slug} is retired but still live`);
});

test('every retired and historic blog URL has a single-hop 301 to a live page', async () => {
  const { paths } = await livePaths();
  const { RETIRED_POSTS, HISTORIC_BLOG_REDIRECTS } = await load('apps/web/src/data/posts/retired-posts.js');
  const expected = {
    ...Object.fromEntries(Object.entries(RETIRED_POSTS).map(([slug, v]) => [slug, v.to])),
    ...HISTORIC_BLOG_REDIRECTS,
  };
  for (const [slug, target] of Object.entries(expected)) {
    const redirect = redirects.get(`/blog/${slug}`);
    assert.ok(redirect, `missing redirect for /blog/${slug}`);
    assert.equal(redirect.destination, target, `/blog/${slug}`);
    assert.equal(redirect.permanent, true);
    assert.ok(paths.has(target.split('#')[0]), `/blog/${slug} -> ${target} is not a live page`);
  }
  for (const redirect of redirects.values()) {
    assert.equal(redirects.has(redirect.destination), false, `redirect chain at ${redirect.source}`);
  }
});

test('sitemap lists only kept posts and indexable categories', async () => {
  const { posts, sitemap } = await livePaths();
  const { RETIRED_POSTS } = await load('apps/web/src/data/posts/retired-posts.js');
  const { BLOG_CATEGORIES, isCategoryIndexable } = await load('apps/web/src/data/blogCategories.js');
  for (const slug of Object.keys(RETIRED_POSTS)) {
    assert.doesNotMatch(sitemap, new RegExp(`/blog/${slug}</loc>`));
  }
  for (const post of posts) assert.match(sitemap, new RegExp(`/blog/${post.slug}</loc>`));
  for (const category of BLOG_CATEGORIES) {
    const listed = sitemap.includes(`/blog/category/${category.key}</loc>`);
    assert.equal(listed, isCategoryIndexable(category.key, posts), category.key);
  }
  assert.doesNotMatch(sitemap, /<loc>https:\/\/matchbybirth\.com\/[^<]+\/<\/loc>/, 'no trailing-slash URLs');
});

test('internal links in kept posts never point at retired URLs', async () => {
  const { posts } = await livePaths();
  const { getRetiredRedirect } = await load('apps/web/src/data/posts/retired-posts.js');
  for (const post of posts) {
    for (const match of String(post.content).matchAll(/href=["'](?:https:\/\/(?:www\.)?matchbybirth\.com)?\/blog\/([a-z0-9-]+)/g)) {
      assert.equal(getRetiredRedirect(match[1]), null, `${post.slug} links to retired /blog/${match[1]}`);
    }
  }
});

test('ads.txt is a plain-text root file not caught by rewrites', () => {
  const ads = fs.readFileSync(path.join(root, 'apps/web/public/ads.txt'), 'utf8');
  assert.equal(ads.trim(), 'google.com, pub-7210866068673514, DIRECT, f08c47fec0942fa0');
  const header = vercel.headers.find((h) => h.source === '/ads.txt');
  assert.ok(header.headers.some((h) => h.key === 'Content-Type' && h.value.startsWith('text/plain')));
  for (const rewrite of vercel.rewrites) {
    assert.ok(!new RegExp(`^${rewrite.source.replace(/:[a-z]+\*?|\(\.\*\)/g, '.*')}$`).test('/ads.txt'), rewrite.source);
  }
  assert.equal(vercel.trailingSlash, false);
});

test('daily AI publishing schedules are paused', () => {
  for (const file of ['blog-sync.yml', 'topic-replenish.yml']) {
    const yml = fs.readFileSync(path.join(root, '.github/workflows', file), 'utf8');
    assert.doesNotMatch(yml, /^\s*schedule:/m, file);
    assert.match(yml, /workflow_dispatch:/, file);
  }
});

test('tool pages and homepage have unique titles, descriptions and visible FAQ content', async () => {
  const content = await load('apps/web/src/data/toolPageContent.js');
  const pages = [content.HOME_CONTENT, content.CRUSH_CONTENT, content.LIFE_PATH_CONTENT, content.MOON_CONTENT];
  assert.equal(new Set(pages.map((p) => p.seoTitle)).size, 4);
  assert.equal(new Set(pages.map((p) => p.seoDescription)).size, 4);
  for (const page of pages) {
    assert.ok(page.faq.length >= 5, page.path);
    const schema = content.buildFaqPageSchema(page);
    assert.equal(schema['@type'], 'FAQPage');
    assert.equal(schema.mainEntity.length, page.faq.length);
    const html = content.renderExplainerHtml(page);
    for (const item of page.faq) assert.ok(html.includes(item.question.replaceAll('"', '&quot;')), item.question);
  }
});

test('birthday twin post answers the query up front', async () => {
  const { posts } = await livePaths();
  const post = posts.find((p) => p.slug === 'same-birthday-compatibility-birthday-twins');
  assert.match(post.title, /^Birthday Twin Meaning/);
  assert.match(post.metaTitle, /Birthday Twin Meaning/);
  const firstParagraph = post.content.trim().split('</p>')[0];
  assert.match(firstParagraph, /A birthday twin is someone who was born on the same month and day as you/);
  assert.ok(post.faq.some((item) => item.question === 'What does birthday twin mean?'));
});
