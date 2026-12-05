export const BLOG_CATEGORIES = [
  {
    key: 'sign-guide',
    label: 'By Zodiac Sign',
    description: 'Compatibility guides for each sign',
    seoTitle: 'Zodiac Sign Compatibility Guides | Match by Birth',
    seoDescription: 'Explore compatibility guides for every zodiac sign, including love, friendship, work, and long-term relationship patterns.',
  },
  {
    key: 'pair-deep-dive',
    label: 'Pair Deep Dives',
    description: 'In-depth analysis of specific pairings',
    seoTitle: 'Zodiac Pair Compatibility Deep Dives | Match by Birth',
    seoDescription: 'Detailed compatibility analysis for specific zodiac pairings, including strengths, challenges, and practical relationship patterns.',
  },
  {
    key: 'learn-astrology',
    label: 'Learn Astrology',
    description: 'Elements, planets, timing, and chart basics',
    seoTitle: 'Learn Astrology and Birth Matching | Match by Birth',
    seoDescription: 'Learn how birth dates, zodiac signs, elements, timing, and compatibility scores can help you reflect on relationships.',
  },
  {
    key: 'moon-signs',
    label: 'Moon Signs',
    description: 'Moon sign compatibility and emotional pattern guides',
    seoTitle: 'Moon Sign Compatibility Guides | Match by Birth',
    seoDescription: 'Read Moon sign compatibility guides focused on emotional needs, timing, friendship, and relationship patterns.',
  },
  {
    key: 'numerology',
    label: 'Numerology',
    description: 'Life path number compatibility guides',
    seoTitle: 'Life Path Number Compatibility Guides | Match by Birth',
    seoDescription: 'Understand life path number compatibility, relationship strengths, and practical reflection prompts for every life path number.',
  },
  {
    key: 'seasonal',
    label: 'Seasonal',
    description: 'Retrogrades, transits, and timely guides',
    seoTitle: 'Seasonal Astrology and Relationship Timing | Match by Birth',
    seoDescription: 'Read seasonal astrology guides for dating, relationship timing, retrogrades, and compatibility patterns throughout the year.',
  },
  {
    key: 'relationships',
    label: 'Relationships',
    description: 'Love, friendship, work, family, and groups',
    seoTitle: 'Relationship Compatibility Guides | Match by Birth',
    seoDescription: 'Use birth date compatibility for love, friendship, family, work, groups, and responsible relationship reflection.',
  },
];

export const ALL_POSTS_CATEGORY = {
  key: 'all',
  label: 'All Posts',
  description: 'All Match by Birth articles and guides',
};

export function getCategoryMeta(categoryKey) {
  return BLOG_CATEGORIES.find((category) => category.key === categoryKey);
}

// Legacy/Sanity category keys that are not real category pages.
const CATEGORY_ALIASES = {
  'learn-numerology': 'numerology',
  compatibility: 'learn-astrology',
  workplace: 'relationships',
};

const KNOWN_CATEGORY_KEYS = new Set(BLOG_CATEGORIES.map((category) => category.key));

// Category archives with fewer posts than this are thin: they are kept
// reachable (noindex, follow) but left out of the sitemap.
export const MIN_INDEXABLE_CATEGORY_POSTS = 3;

export function countPostsInCategory(categoryKey, posts = []) {
  return posts.filter((post) => getPostCategory(post) === categoryKey).length;
}

export function isCategoryIndexable(categoryKey, posts = []) {
  return countPostsInCategory(categoryKey, posts) >= MIN_INDEXABLE_CATEGORY_POSTS;
}

export function getPostCategory(post) {
  if (post.slug === 'moon-signs-emotional-compatibility') return 'moon-signs';

  if (post.category) {
    const normalized = CATEGORY_ALIASES[post.category] || post.category;
    if (KNOWN_CATEGORY_KEYS.has(normalized)) return normalized;
  }
  if (post.tags?.some((tag) => ['moon-signs', 'moon-sign', 'moon'].includes(tag))) return 'moon-signs';
  if (post.slug.endsWith('-compatibility') && !post.slug.includes('-compatibility-')) return 'sign-guide';
  if (post.tags?.some((tag) => ['life-path', 'numerology'].includes(tag))) return 'numerology';
  if (post.tags?.some((tag) => ['elements', 'fire', 'earth', 'air', 'water', 'synastry', 'natal-chart', 'birth-date', 'houses', 'planets'].includes(tag))) return 'learn-astrology';
  if (post.tags?.some((tag) => ['retrograde', 'full-moon', 'new-moon', 'valentine', '2026', 'seasonal', 'timing'].includes(tag))) return 'seasonal';
  if (post.tags?.includes('compatibility')) return 'pair-deep-dive';
  return 'relationships';
}
