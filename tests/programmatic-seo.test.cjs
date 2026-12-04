const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const root = path.resolve(__dirname, '..');

test('zodiac pairing helper creates 144 non-colliding and-style URLs', async () => {
  const { getCanonicalZodiacPairingPages, getZodiacPairingPages } = await import(pathToFileURL(
    path.join(root, 'tools/zodiac-pairings.mjs'),
  ));

  const pages = getZodiacPairingPages();
  const slugs = pages.map((page) => page.slug);

  assert.equal(pages.length, 144);
  assert.equal(new Set(slugs).size, 144);
  assert.ok(slugs.includes('aries-and-scorpio-compatibility'));
  assert.ok(slugs.includes('scorpio-and-aries-compatibility'));
  assert.equal(slugs.includes('aries-scorpio-compatibility'), false);
  assert.equal(getCanonicalZodiacPairingPages().length, 78);
});

test('SSG no longer prerenders the retired programmatic pairing pages', () => {
  const source = fs.readFileSync(path.join(root, 'tools/build-ssg.mjs'), 'utf8');

  assert.doesNotMatch(source, /getZodiacPairingPosts\(\)/);
  assert.doesNotMatch(source, /preRenderZodiacPairings\(/);
});

test('sitemap excludes retired pairing pages and has unique URLs', async () => {
  const { generateSitemapXml } = await import(pathToFileURL(
    path.join(root, 'apps/web/tools/generate-sitemap.js'),
  ));

  const sitemap = generateSitemapXml();
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);

  assert.equal((sitemap.match(/-and-[a-z]+-compatibility/g) || []).length, 0);
  assert.doesNotMatch(sitemap, /https:\/\/matchbybirth\.com\/blog\/aries-scorpio-compatibility/);
  assert.match(sitemap, /https:\/\/matchbybirth\.com\/blog\/zodiac-sign-compatibility-ranked/);
  assert.equal(new Set(locations).size, locations.length);
});

test('every programmatic pairing URL 301s to the ranked compatibility pillar', async () => {
  const { getZodiacPairingPages } = await import(pathToFileURL(
    path.join(root, 'tools/zodiac-pairings.mjs'),
  ));
  const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  const redirects = new Map(vercel.redirects.filter((r) => !r.has).map((r) => [r.source, r]));

  for (const page of getZodiacPairingPages()) {
    const redirect = redirects.get(page.path);
    assert.ok(redirect, `missing redirect for ${page.path}`);
    assert.equal(redirect.destination, '/blog/zodiac-sign-compatibility-ranked');
    assert.equal(redirect.permanent, true);
  }
});

test('generated zodiac pairing routes resolve to substantive runtime posts', async () => {
  const { getZodiacPairingPostBySlug } = await import(pathToFileURL(
    path.join(root, 'tools/zodiac-pairings.mjs'),
  ));

  const post = getZodiacPairingPostBySlug('aries-and-scorpio-compatibility');

  assert.equal(post.slug, 'aries-and-scorpio-compatibility');
  assert.equal(post.category, 'pair-deep-dive');
  assert.match(post.title, /Aries and Scorpio Compatibility/);
  assert.match(post.content, /Elemental rhythm: Fire and Water/);
  assert.ok(post.content.replace(/<[^>]+>/g, ' ').length > 1500);
  assert.equal(getZodiacPairingPostBySlug('not-a-real-pairing'), null);
});

test('inverse pairing routes share one canonical URL and article identity', async () => {
  const { getZodiacPairingPostBySlug } = await import(pathToFileURL(
    path.join(root, 'tools/zodiac-pairings.mjs'),
  ));
  const { getBlogPostSeo } = await import(pathToFileURL(
    path.join(root, 'apps/web/src/lib/blogSeo.js'),
  ));
  const { renderArticleHtml } = await import(pathToFileURL(
    path.join(root, 'apps/web/tools/prerender-blog-html.js'),
  ));

  const canonical = getZodiacPairingPostBySlug('aries-and-scorpio-compatibility');
  const inverse = getZodiacPairingPostBySlug('scorpio-and-aries-compatibility');

  assert.equal(canonical.canonicalSlug, 'aries-scorpio-compatibility');
  assert.equal(inverse.canonicalSlug, canonical.canonicalSlug);
  assert.equal(inverse.title, canonical.title);
  assert.equal(inverse.content, canonical.content);
  assert.equal(getBlogPostSeo(inverse).url, 'https://matchbybirth.com/blog/aries-scorpio-compatibility');
  assert.match(
    renderArticleHtml({ template: '<html><body><div id="root"></div></body></html>', post: inverse }),
    /<link rel="canonical" href="https:\/\/matchbybirth\.com\/blog\/aries-scorpio-compatibility"/,
  );
  assert.match(
    renderArticleHtml({ template: '<html><body><div id="root"></div></body></html>', post: inverse }),
    /<link rel="canonical"[^>]+data-react-helmet="true"/,
  );
});

test('blog index no longer links to retired pairing pages', () => {
  const staticRenderer = fs.readFileSync(
    path.join(root, 'apps/web/tools/prerender-blog-html.js'),
    'utf8',
  );
  const blogPage = fs.readFileSync(
    path.join(root, 'apps/web/src/pages/BlogPage.jsx'),
    'utf8',
  );

  assert.doesNotMatch(staticRenderer, /getCanonicalZodiacPairingPages/);
  assert.doesNotMatch(blogPage, /getCanonicalZodiacPairingPages/);
  assert.doesNotMatch(blogPage, /Find your zodiac pairing/);
});

test('editorial duplicates resolve to the strongest existing article', async () => {
  const { getCanonicalBlogPostSlug } = await import(pathToFileURL(
    path.join(root, 'tools/zodiac-pairings.mjs'),
  ));
  const { getBlogPostPath } = await import(pathToFileURL(
    path.join(root, 'apps/web/src/lib/blogSeo.js'),
  ));

  assert.equal(
    getCanonicalBlogPostSlug('gemini-libra-compatibility'),
    'libra-gemini-air-sign-romance',
  );
  assert.equal(
    getBlogPostPath({ slug: 'gemini-libra-compatibility' }),
    '/blog/libra-gemini-air-sign-romance',
  );
});

test('runtime blog route does not resurrect retired pairing pages', () => {
  const source = fs.readFileSync(
    path.join(root, 'apps/web/src/pages/BlogPostPage.jsx'),
    'utf8',
  );

  assert.doesNotMatch(source, /getZodiacPairingPostBySlug\(slug\)/);
  assert.match(source, /noindex,nofollow/);
});
