// Explanatory content for the homepage and the three calculator pages.
// One source of truth: the React pages render it, and tools/build-ssg.mjs
// prerenders the same text (plus FAQPage JSON-LD) into the static HTML, so
// crawlers and visitors see identical content.
//
// Every number below mirrors the real scoring code:
//   shared/compatibility.cjs   (birth date score)
//   apps/web/src/lib/lifePath.js (Life Path score)
//   apps/web/src/lib/moonSign.js (Moon sign score)
// If the scoring changes, update this file too.

const SITE_URL = 'https://matchbybirth.com';

export const HOME_CONTENT = {
  path: '/',
  seoTitle: 'Birth Date Compatibility Calculator (Free) | Match by Birth',
  seoDescription: 'Compare two birthdays or a whole group. Get a free compatibility score, see exactly how it is calculated, and what each part means. No signup; birth dates are not stored.',
  explainer: {
    eyebrow: 'How the score works',
    heading: 'How the birth date compatibility score is calculated',
    intro: 'Match by Birth turns two birth dates into one overall score and five area scores. Nothing about it is random: the same two birth dates always give the same result. Here is exactly what happens.',
    sections: [
      {
        heading: '1. Each birthday becomes a Sun sign and an element',
        paragraphs: [
          'The calculator reads the zodiac (Sun) sign for each birth date and groups it into one of four elements: fire (Aries, Leo, Sagittarius), earth (Taurus, Virgo, Capricorn), air (Gemini, Libra, Aquarius) and water (Cancer, Scorpio, Pisces).',
          'If you add a birth time and birthplace (Exact Mode), the Sun sign is checked against the Sun\'s actual position at that moment. That matters for birthdays near a sign change, roughly the 19th to the 23rd of each month.',
        ],
      },
      {
        heading: '2. The element pairing sets the starting range',
        paragraphs: ['Astrology treats some element pairs as naturally easier than others. The calculator uses that as the baseline:'],
        list: [
          'Same element (for example Taurus and Capricorn): 88 to 95',
          'Fire and air: 76 to 85',
          'Earth and water: 74 to 83',
          'Fire and earth: 52 to 63',
          'Air and water: 48 to 59',
          'Fire and water, or earth and air: 42 to 55',
        ],
      },
      {
        heading: '3. Five areas, one weighted score',
        paragraphs: [
          'The baseline is split into five areas: chemistry (25% of the overall score), communication (20%), stability (20%), growth (20%) and emotional intuition (15%).',
          'Each area then gets a fixed adjustment of up to 9 points up or down, worked out from both full birth dates. That is why two couples with the same signs can see different breakdowns. Area scores stay between 20 and 98, and the overall score is their weighted average.',
        ],
      },
      {
        heading: '4. Exact Mode adds the aspects between two charts',
        paragraphs: [
          'When both people add a birth time and place, Match by Birth calculates both birth charts and the aspects between them (synastry). Supportive aspects raise the area they relate to and tense aspects lower it, by at most 12 points per area. The result shows both the date-only score and the exact score so you can see what changed.',
        ],
      },
      {
        heading: 'What the score bands mean',
        list: [
          '80 and above: high harmony. The connection has an easy natural rhythm.',
          '60 to 79: strong potential. A solid base with one or two areas to talk about.',
          'Below 60: mixed. Care may look different to each person, so clear requests matter more.',
        ],
        paragraphs: [
          'The labels change with the relationship type you choose (love, friendship or work). Group mode compares every pair among 3 to 7 people, ranks the pairs, averages them into a group score and points out the pair that needs the most attention.',
        ],
      },
    ],
    examples: [
      {
        title: 'Taurus (May 2, 1994) and Capricorn (January 8, 1992)',
        body: 'Both earth signs, so the baseline is high. Overall 95: chemistry 95, communication 96, stability 98, growth 92, emotional intuition 95. Label: High Romantic Harmony. The lowest area, growth, is the one worth talking about: two steady people can get comfortable and stop trying new things.',
      },
      {
        title: 'Gemini (June 1, 2000) and Pisces (March 5, 1999)',
        body: 'Air and water start in the high 40s to high 50s. Overall 54: chemistry 60, growth 58, communication 53, emotional intuition 51, stability 45. Label: Mixed Romantic Match. Chemistry is the strength; stability is the watch area, so agreeing on plans out loud helps more than guessing.',
      },
    ],
  },
  faq: [
    {
      question: 'Do I need an exact birth time?',
      answer: 'No. A calendar birth date is enough for a full reading. Birth time and place are optional and mainly help when a birthday falls near a sign change, or when you want the chart-to-chart aspects in Exact Mode.',
    },
    {
      question: 'Are birth dates stored?',
      answer: 'No. Birth dates are processed to calculate the result and are not stored or included in share links. Saved results keep display names, signs and scores only.',
    },
    {
      question: 'Can I compare a group?',
      answer: 'Yes. Group mode compares 3 to 7 people, scores every unique pair, ranks them, and averages them into one group score.',
    },
    {
      question: 'Why do two couples with the same signs get different scores?',
      answer: 'The signs set the starting range, but each of the five areas is adjusted by up to 9 points using both full birth dates. So a Leo and Sagittarius pair born on different days will see a different breakdown, while the same two dates always give the same result.',
    },
    {
      question: 'What is a good compatibility score?',
      answer: 'Scores of 80 and above are labeled high harmony and 60 to 79 strong potential. A lower score is not a verdict. It means care and communication may look different to each person, which is worth naming early.',
    },
    {
      question: 'Is birth date compatibility scientifically proven?',
      answer: 'No. Astrology and numerology are not scientific predictors of relationship success. Match by Birth is built for reflection and conversation, and it should never replace your own judgment.',
    },
  ],
};

export const CRUSH_CONTENT = {
  path: '/tools/crush-birthday-compatibility',
  seoTitle: 'Crush Birthday Compatibility Calculator: Free Birthday Match Test',
  seoDescription: 'Crush birthday compatibility calculator: enter two birthdays to see your romantic match score, the five areas behind it and what to talk about next. Free and private.',
  explainer: {
    eyebrow: 'How it works',
    heading: 'How the crush compatibility score is worked out',
    intro: 'This page uses the same engine as the main Match by Birth calculator, set to a romantic reading. Your two birthdays become Sun signs, the element pairing sets a starting range, and five areas are scored from there.',
    sections: [
      {
        heading: 'What you will see',
        list: [
          'An overall score from the five areas: chemistry (25%), communication (20%), stability (20%), growth (20%) and emotional intuition (15%).',
          'Your strongest area, the part of the connection that is likely to feel easy.',
          'A watch area, the lowest-scoring area, where mixed signals are most likely.',
          'One conversation prompt so you have something useful to do with the result.',
        ],
      },
      {
        heading: 'The romantic labels',
        list: [
          '80 and above: High Romantic Harmony.',
          '60 to 79: Strong Romantic Potential.',
          'Below 60: Mixed Romantic Match, a connection that can grow with intention.',
        ],
        paragraphs: [
          'Same-element pairs (two fire signs, two earth signs and so on) start highest, at 88 to 95. Fire with air and earth with water start in the mid 70s to mid 80s. The other pairings start between the low 40s and low 60s before the five areas are adjusted using both full birth dates.',
        ],
      },
      {
        heading: 'How to read it honestly',
        paragraphs: [
          'A high score does not mean they like you back, and a low score does not mean it is doomed. What the result can do is give you language for what you already notice: whether you match on pace, how you each communicate, and where a misunderstanding is most likely. Use the watch area as a question to ask, not a conclusion.',
        ],
      },
    ],
    examples: [
      {
        title: 'Leo (August 5, 1998) and Sagittarius (December 1, 1997)',
        body: 'Two fire signs. Overall 91: chemistry 98, growth 95, emotional intuition 88, communication 87, stability 86. High Romantic Harmony, with stability as the area to watch: lots of spark, so make sure plans actually get made.',
      },
      {
        title: 'Aries (April 3, 1995) and Cancer (July 10, 1996)',
        body: 'Fire and water start low. Overall 39: stability 45, chemistry 39, growth 38, communication 37, emotional intuition 37. Mixed Romantic Match. That reads as different emotional speeds, not a dead end: Aries tends to say it now, Cancer tends to wait until it feels safe.',
      },
    ],
  },
  faq: [
    {
      question: 'Do I need their birth time?',
      answer: 'No. You can start with names and birth dates only. Birth time and place are optional for people who want a more precise Sun sign check near a sign boundary.',
    },
    {
      question: 'Will they know I checked?',
      answer: 'No. Match by Birth does not notify anyone. You can use the result privately or share it only if you choose to.',
    },
    {
      question: 'What if I only know their birthday, not the year?',
      answer: 'The month and day are enough to know their Sun sign, but the five-area breakdown uses the full date. A guessed year will still give a reading, but the area scores may shift once you know the real one.',
    },
    {
      question: 'What if their birthday is on a cusp?',
      answer: 'Birthdays around the 19th to 23rd of a month can fall on either side of a sign change depending on the year and time of birth. Add their birth time and place if you know them, and the calculator will check the exact sign.',
    },
    {
      question: 'Does a low score mean we are not compatible?',
      answer: 'No. The score is a conversation starter. It points to strengths, possible friction, and one useful next step, but it should not replace your own judgment.',
    },
  ],
};

export const LIFE_PATH_CONTENT = {
  path: '/tools/life-path-compatibility',
  seoTitle: 'Life Path Compatibility Calculator (Free) | Match by Birth',
  seoDescription: 'Compare two birth dates with a free Life Path compatibility calculator. See how the number score works, every 1–9 pairing, and master numbers 11, 22 and 33.',
  explainer: {
    eyebrow: 'How the score works',
    heading: 'How Life Path compatibility is calculated',
    intro: 'This calculator uses numerology only. It does not look at zodiac signs, so your score here can differ from the main birth date calculator.',
    sections: [
      {
        heading: 'Step 1: find each Life Path number',
        paragraphs: [
          'Reduce the month, the day and the year of birth to single digits separately, add those three results, and reduce again. Stop if the total is 11, 22 or 33; those are kept as master numbers.',
          'Example: August 24, 1995. Month 8. Day 2 + 4 = 6. Year 1 + 9 + 9 + 5 = 24, then 2 + 4 = 6. Total 8 + 6 + 6 = 20, then 2 + 0 = 2. Life Path 2.',
        ],
      },
      {
        heading: 'Step 2: score the pair',
        list: [
          'Two people with the same number score 84 (86 when it is a master number).',
          'Different numbers use a fixed table of 1–9 pairings that runs from 62 to 90, each with its own pattern, such as "initiative meeting emotional attunement" for 1 and 2.',
          'Master numbers are compared through their root (11 as 2, 22 as 4, 33 as 6) and then get 2 extra points, up to 95.',
          'A pairing not listed in the table defaults to 72.',
        ],
      },
      {
        heading: 'Step 3: turn it into something usable',
        paragraphs: [
          'Each result names the pattern between the two numbers, a watch area where their default habits may collide, and one question to talk through. The score is a shorthand; the watch area is usually the more useful part.',
        ],
      },
    ],
    examples: [
      {
        title: 'August 24, 1995 (Life Path 2) and March 12, 1993 (Life Path 1)',
        body: 'Score 78: initiative meeting emotional attunement. Life Path 1 tends to decide fast; Life Path 2 tends to read the room first. Agree on who decides what before it turns into a contest.',
      },
      {
        title: 'January 1, 1988 (Life Path 1) and May 15, 1991 (Life Path 4)',
        body: 'Score 70: drive meeting structure. 1 pushes for movement while 4 protects the plan. It works best when both agree which promises cannot move and what can stay flexible.',
      },
      {
        title: 'November 29, 1990 and July 4, 1992 (both Life Path 5)',
        body: 'Score 84: shared freedom and movement. Easy to have fun together; the watch area is consistency, so a few fixed routines go a long way.',
      },
    ],
  },
  faq: [
    {
      question: 'Is a life path number the same as a zodiac sign?',
      answer: 'No. A zodiac sign is based on the season of birth. A life path number is calculated from the digits in a birth date. Match by Birth treats it as a reflection layer, not a prediction.',
    },
    {
      question: 'Do I need birth time or place?',
      answer: 'No. Life path numbers only need a calendar birth date. Time and place can matter for astrology, but they are not needed for this numerology layer.',
    },
    {
      question: 'Are master numbers included?',
      answer: 'Yes. Most life path numbers reduce to one digit, but Match by Birth keeps 11, 22, and 33 when the final calculation lands on one of those master numbers.',
    },
    {
      question: 'Which Life Path numbers are most compatible with 1?',
      answer: 'In the chart on this page, Life Path 1 tends to flow most easily with 3, 5 and 8, and needs more translation with 4, 6 and 7. Any pairing can work; the chart shows where less explaining is usually needed.',
    },
    {
      question: 'Why is my score different from the main calculator?',
      answer: 'The main calculator scores Sun-sign elements and five relationship areas. This page scores numerology only, so the two numbers measure different things and will not always agree.',
    },
    {
      question: 'What is Life Path 1 and 6 compatibility?',
      answer: 'In the table on this page, Life Path 1 and 6 score 68: ambition meeting responsibility. Life Path 1 wants to move and decide quickly, while Life Path 6 wants to care for people and keep commitments. It works when each respects what the other is protecting.',
    },
    {
      question: 'What is Life Path 4 compatibility like?',
      answer: 'Life Path 4 pairs most smoothly with 2, 6 and 8, and needs more translation with 1, 3 and 5. Life Path 4 brings reliability and standards; friction shows up when a partner wants to change plans quickly.',
    },
  ],
};

export const MOON_CONTENT = {
  path: '/tools/moon-sign-compatibility',
  seoTitle: 'Moon Sign Compatibility Calculator: Find & Compare Moon Signs | Match by Birth',
  seoDescription: 'Find your Moon sign from your birth date and compare two Moon signs. See how the emotional compatibility score works, examples for each match type, and FAQs.',
  explainer: {
    eyebrow: 'How it works',
    heading: 'How Moon sign compatibility is calculated',
    intro: 'Your Moon sign is where the Moon was in the zodiac when you were born. Astrology reads it as your emotional style: what comforts you, how you react under stress, and what kind of care lands.',
    sections: [
      {
        heading: 'How your Moon sign is found',
        paragraphs: [
          'The calculator works out the Moon\'s position along the zodiac at your birth using standard astronomical formulas. With only a birth date it uses midday (UTC) on that day. With a birth time and birthplace it uses the exact moment, converted from your local time zone.',
          'The Moon changes sign about every two and a half days, so on the day it changes, the birth time decides which sign you get. That is the main reason to add it.',
        ],
      },
      {
        heading: 'How two Moon signs are scored',
        list: [
          'Same Moon sign: 92, "Natural emotional rhythm".',
          'Same element (for example Cancer and Pisces, both water): 86, "Supportive emotional match".',
          'Complementary elements, fire with air or earth with water: 79, "Supportive emotional match".',
          'Any other pairing: 64, "Growth-oriented match".',
        ],
        paragraphs: [
          'Alongside the score you get each person\'s emotional need, the watch area where those needs may clash, and one question to ask each other.',
        ],
      },
      {
        heading: 'Moon sign vs Sun sign compatibility',
        paragraphs: [
          'Sun sign compatibility looks at identity and how two people show up. Moon sign compatibility looks at what each person needs to feel safe and cared for. Two people can have very different Sun signs and still recognize each other emotionally, or the other way round.',
        ],
      },
    ],
    examples: [
      {
        title: 'Cancer Moon and Pisces Moon',
        body: 'Both water, so 86. Both tend to notice feelings quickly; the risk is absorbing each other\'s moods, so naming what each of you needs on a hard day helps.',
      },
      {
        title: 'Taurus Moon and Cancer Moon',
        body: 'Earth with water, so 79. Taurus tends to soothe through routine and practical care; Cancer through closeness and reassurance. They complement each other once each knows what the other counts as care.',
      },
      {
        title: 'Aries Moon and Capricorn Moon',
        body: 'Fire with earth, so 64. Aries tends to react fast and move on; Capricorn tends to go quiet and handle it. Neither is wrong, but each can misread the other as not caring.',
      },
    ],
  },
  faq: [
    {
      question: 'What does a Moon sign describe?',
      answer: 'In astrology, the Moon sign is used as a shorthand for emotional needs, instinctive reactions, comfort, and the kind of care that feels natural.',
    },
    {
      question: 'Do I need an exact birth time?',
      answer: 'A birth date gives a useful estimate. Birth time and birthplace make the result more precise, especially on a day when the Moon changed signs.',
    },
    {
      question: 'Why does the calculator ask for a birthplace?',
      answer: 'Only to convert your local birth time to the right moment in time. The place sets the time zone; it is not stored.',
    },
    {
      question: 'Is Moon sign compatibility more important than Sun sign compatibility?',
      answer: 'Many astrologers treat the Moon as the better guide to day-to-day emotional fit, while the Sun describes identity. Match by Birth shows both so you can compare them.',
    },
    {
      question: 'Does a difficult Moon match mean the relationship will fail?',
      answer: 'No. A Moon match is a reflection tool, not a verdict. Different emotional styles can work well when both people name what support and repair look like.',
    },
  ],
};

export function buildFaqPageSchema(content) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${SITE_URL}${content.path === '/' ? '/' : content.path}#faq`,
    mainEntity: content.faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// Static HTML for prerendering (tools/build-ssg.mjs).
export function renderExplainerHtml(content) {
  const { explainer, faq } = content;
  const sections = explainer.sections.map((section) => `
          <h3>${escapeHtml(section.heading)}</h3>
          ${(section.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
          ${section.list ? `<ul>${section.list.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : ''}`).join('');
  const examples = explainer.examples.map((example) => `
          <h3>${escapeHtml(example.title)}</h3>
          <p>${escapeHtml(example.body)}</p>`).join('');
  const faqHtml = faq.map((item) => `
          <h3>${escapeHtml(item.question)}</h3>
          <p>${escapeHtml(item.answer)}</p>`).join('');
  return `
        <section id="how-it-works">
          <h2>${escapeHtml(explainer.heading)}</h2>
          <p>${escapeHtml(explainer.intro)}</p>${sections}
        </section>
        <section id="examples">
          <h2>Examples</h2>${examples}
        </section>
        <section id="faq">
          <h2>Frequently asked questions</h2>${faqHtml}
        </section>`;
}
