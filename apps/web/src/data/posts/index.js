import editorialPostsDec2026 from './editorial-posts-2026-12.js';
import editorialPosts from './editorial-posts-2026-09.js';
import editorialPostsOct2026 from './editorial-posts-2026-10.js';
import sanityPosts from './sanity-posts.generated.js';
import part1 from './posts-legacy-part1.js';
import part2 from './posts-legacy-part2.js';
import part3 from './posts-legacy-part3.js';
import part4 from './posts-legacy-part4.js';
import part5 from './posts-legacy-part5.js';
import part6 from './posts-legacy-part6.js';
import part7 from './posts-legacy-part7.js';
import part8 from './posts-legacy-part8.js';
import part9 from './posts-legacy-part9.js';
import part10 from './posts-legacy-part10.js';
import part11 from './posts-legacy-part11.js';
import { getRetiredRedirect, isRetiredPostSlug } from './retired-posts.js';
import { appendBirthdayTwinLink } from '../birthdayTwinLinks.js';

const posts = [...part1, ...part2, ...part3, ...part4, ...part5, ...part6, ...part7, ...part8, ...part9, ...part10, ...part11];

// Point internal links at the final destination of a retired URL so readers and
// crawlers never hop through a redirect.
const BLOG_LINK_PATTERN = /href=(["'])(?:https:\/\/(?:www\.)?matchbybirth\.com)?\/blog\/([a-z0-9-]+)\/?(#[^"']*)?\1/g;

const RANKED_PILLAR = '/blog/zodiac-sign-compatibility-ranked';
const SIGN_ANCHORS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];

// Retired sign and pair posts fold into the ranked pillar. Send those links to
// the matching sign section instead of the top of the page.
function signAnchorFor(slug) {
  const first = String(slug).split('-')[0];
  return SIGN_ANCHORS.includes(first) ? `#${first}` : '';
}

export function rewriteRetiredLinks(html) {
  if (typeof html !== 'string') return html;
  return html.replace(BLOG_LINK_PATTERN, (match, quote, slug, hash = '') => {
    const target = getRetiredRedirect(slug);
    if (!target) return match;
    const anchor = hash || (target === RANKED_PILLAR ? signAnchorFor(slug) : '');
    return `href=${quote}${target}${anchor}${quote}`;
  });
}

// The ranked pillar has one section per sign. Give each sign heading an id so
// links from retired sign and pair posts can jump straight to that section.
const SIGN_HEADINGS = [
  ['Aries (March 21 - April 19)', 'aries'],
  ['Taurus (April 20 - May 20)', 'taurus'],
  ['Gemini (May 21 - June 21)', 'gemini'],
  ['Cancer (June 21 - July 22)', 'cancer'],
  ['Leo (July 23 - August 22)', 'leo'],
  ['Virgo (August 23 - September 22)', 'virgo'],
  ['Libra (September 23 - October 22)', 'libra'],
  ['Scorpio (October 23 - November 21)', 'scorpio'],
  ['Sagittarius (November 22 - December 21)', 'sagittarius'],
  ['Capricorn (December 22 - January 19)', 'capricorn'],
  ['Aquarius (January 20 - February 18)', 'aquarius'],
  ['Pisces (February 19 - March 20)', 'pisces'],
];

function addSignAnchors(html) {
  if (typeof html !== 'string') return html;
  return SIGN_HEADINGS.reduce(
    (out, [label, id]) => out.replace(`<h2>${label}</h2>`, `<h2 id="${id}">${label}</h2>`),
    html,
  );
}

function publishable(allPosts) {
  const seen = new Set();
  return allPosts
    .filter((post) => {
      if (!post?.slug || isRetiredPostSlug(post.slug) || seen.has(post.slug)) return false;
      seen.add(post.slug);
      return true;
    })
    .map((post) => ({
      ...post,
      content: rewriteRetiredLinks(
        appendBirthdayTwinLink(
          post.slug,
          post.slug === 'zodiac-sign-compatibility-ranked' ? addSignAnchors(post.content) : post.content,
        ),
      ),
      relatedSlugs: Array.isArray(post.relatedSlugs)
        ? post.relatedSlugs.filter((slug) => !isRetiredPostSlug(slug))
        : post.relatedSlugs,
    }));
}

export const existingPosts = publishable(posts);
export default publishable([...editorialPostsDec2026, ...editorialPostsOct2026, ...editorialPosts, ...posts, ...sanityPosts]);
