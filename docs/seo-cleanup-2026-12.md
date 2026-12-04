# SEO quality cleanup — December 2026

Why: AdSense flagged matchbybirth.com for "Low value content". Search Console (Sep 3 – Dec 2, 2026) showed 110 indexed vs 286 not indexed pages and 40 clicks.

Result: **59 posts kept**, **93 merged** into a stronger post, **20 removed**, plus the **144 programmatic `/blog/<sign>-and-<sign>-compatibility` pages retired**. Every retired URL (and 35 older URLs that were already 404ing) 301-redirects in `vercel.json`. The machine-readable list is `apps/web/src/data/posts/retired-posts.js`.

"Merged" means the weaker URL 301-redirects to the stronger post and its traffic signals consolidate there; the weaker post's text was not pasted into the target (copying it would recreate the duplication). Worth folding a paragraph or two in by hand where the target is missing something.

GSC = clicks / impressions, last 3 months.

## Kept (59)

### Pillars and highest-intent pages

- `zodiac-sign-compatibility-ranked` (3096 words, GSC 0/2) — Pillar hub: every sign's best and hardest matches (3,096 words); absorbs all thin Sun-sign pair posts.
- `same-birthday-compatibility-birthday-twins` (1286 words, GSC 4/1201) — Top page in Search Console (1,201 impressions); rewritten to answer "birthday twin meaning".
- `zodiac-signs-attachment-styles` (807 words, GSC 1/233) — 2nd-highest blog impressions (233) with a click; distinct psychology angle.
- `vertex-astrology-fated-encounters` (880 words, GSC 0/111) — 111 impressions; absorbs the newer Vertex-in-synastry duplicate.
- `jupiter-signs-compatibility-meaning` (1642 words, GSC 2/95) — 95 impressions, 2 clicks; substantive (1,642 words).
- `mars-signs-conflict-styles` (1389 words, GSC 2/83) — 83 impressions, 2 clicks; substantive and unique.
- `birth-chart-compatibility-guide` (1133 words, GSC 0/63) — 63 impressions; hub for comparing two charts.
- `synastry-vs-composite-charts` (885 words, GSC 1/29) — 29 impressions, 1 click; answers a clear question.
- `moon-signs-emotional-compatibility` (1276 words, GSC 0/17) — Supports the Moon sign tool; 17 impressions; absorbs thin emotional-support listicle.
- `chinese-zodiac-compatibility-guide` (1094 words, GSC 0/31) — 31 impressions; unique topic (was duplicated 4x in data, now deduped).
- `how-to-calculate-life-path-number` (1526 words, GSC 0/0) — Core how-to behind the Life Path tool (567 tool impressions).

### Planets and chart basics

- `mercury-signs-communication-style` (1150 words, GSC 0/25) — 25 impressions; absorbs Mercury-in-synastry overlap.
- `venus-signs-love-language` (1122 words, GSC 0/2) — Unique, substantive (1,122 words); absorbs dated Venus-in-Libra post.
- `sun-moon-rising-signs-difference` (1079 words, GSC 0/0) — Evergreen high-intent explainer (1,079 words).
- `rising-signs-compatibility-first-impressions` (1297 words, GSC 0/10) — 10 impressions; absorbs first-date-energy overlap.
- `planets-in-astrology-guide` (918 words, GSC 0/0) — Evergreen basics explainer; absorbs Black Moon Lilith.
- `how-to-read-your-birth-chart-beginners` (1010 words, GSC 0/0) — Evergreen beginner explainer; absorbs stellium and astrocartography.
- `astrology-aspects-explained` (816 words, GSC 0/7) — 7 impressions; absorbs aspect-patterns overlap.
- `twelve-astrological-houses-compatibility-complete-guide` (1300 words, GSC 0/6) — Houses hub; absorbs the older houses explainer and 5th/8th/11th house posts.
- `house-overlays-in-synastry` (1481 words, GSC 0/8) — 8 impressions; distinct synastry technique.
- `seventh-house-partnership-axis` (1298 words, GSC 0/1) — Partnership house; absorbs the Descendant post (same axis).
- `twelfth-house-hidden-patterns` (2893 words, GSC 0/16) — 16 impressions; substantive (2,893 words).
- `north-south-node-astrology` (927 words, GSC 0/1) — Evergreen nodes explainer; absorbs North-Node-synastry overlap.
- `chiron-in-relationships` (1883 words, GSC 0/2) — Relationship-focused Chiron guide; absorbs general Chiron post.
- `saturn-in-synastry` (1660 words, GSC 0/6) — 6 impressions; absorbs Saturn-sign overlap.
- `juno-asteroid-commitment-astrology` (1021 words, GSC 0/0) — Unique commitment topic (1,021 words).
- `zodiac-modalities-cardinal-fixed-mutable` (772 words, GSC 0/1) — Evergreen basics; target for old cardinal/fixed/mutable URL.
- `zodiac-decans-explained` (865 words, GSC 2/11) — 11 impressions, 2 clicks.
- `sidereal-vs-tropical-astrology` (1026 words, GSC 0/0) — Unique explainer (1,026 words).
- `zodiac-sign-myths-legends-stories` (719 words, GSC 0/14) — 14 impressions; unique mythology angle.
- `midheaven-career-astrology` (1011 words, GSC 0/12) — 12 impressions; unique.

### Relationships

- `chemistry-vs-compatibility` (2414 words, GSC 0/0) — High-intent question, 2,414 words; absorbs easy-matches and myths-debunked.
- `what-makes-love-feel-safe` (2445 words, GSC 0/1) — Substantive emotional-security guide; absorbs self-love listicle.
- `hard-matches-still-last` (2208 words, GSC 0/1) — Substantive; absorbs opposites-attract and surprising-pairs listicles.
- `relationship-timing-in-astrology` (1947 words, GSC 1/16) — 16 impressions, 1 click; timing hub; absorbs electional + dated transit posts.
- `long-term-potential-synastry` (2178 words, GSC 0/4) — Staying-power guide; absorbs mutual-effort overlap.
- `twin-flame-astrology-signs` (1150 words, GSC 0/14) — 14 impressions; distinct search intent.
- `zodiac-compatibility-parenting-styles` (548 words, GSC 0/30) — 30 impressions; unique family angle (short, expand later).
- `group-zodiac-compatibility-friendship-dynamics` (365 words, GSC 1/40) — 40 impressions, 1 click; matches Group Mode (short, expand later).
- `life-path-in-friendships` (934 words, GSC 0/24) — 24 impressions; friendship numerology angle.
- `why-birth-time-matters-in-compatibility` (1126 words, GSC 0/3) — Explains Exact Mode; absorbs exact-mode-vs-sun-sign.

### Numerology

- `life-path-1` (646 words, GSC 0/1) — "Life Path 1" is a real search query; absorbs the templated life-path-1-connection-style post where one existed.
- `life-path-2` (631 words, GSC 0/3) — "Life Path 2" is a real search query; absorbs the templated life-path-2-connection-style post where one existed.
- `life-path-3` (668 words, GSC 0/51) — "Life Path 3" is a real search query; absorbs the templated life-path-3-connection-style post where one existed.
- `life-path-4` (679 words, GSC 0/2) — "Life Path 4" is a real search query; absorbs the templated life-path-4-connection-style post where one existed.
- `life-path-5` (688 words, GSC 0/0) — "Life Path 5" is a real search query; absorbs the templated life-path-5-connection-style post where one existed.
- `life-path-6` (716 words, GSC 0/2) — "Life Path 6" is a real search query; absorbs the templated life-path-6-connection-style post where one existed.
- `life-path-7` (740 words, GSC 0/0) — "Life Path 7" is a real search query; absorbs the templated life-path-7-connection-style post where one existed.
- `life-path-8` (732 words, GSC 0/0) — "Life Path 8" is a real search query; absorbs the templated life-path-8-connection-style post where one existed.
- `life-path-9` (751 words, GSC 0/0) — "Life Path 9" is a real search query; absorbs the templated life-path-9-connection-style post where one existed.
- `life-path-11` (712 words, GSC 0/2) — "Life Path 11" is a real search query; absorbs the templated life-path-11-connection-style post where one existed.
- `life-path-22` (740 words, GSC 0/1) — "Life Path 22" is a real search query; absorbs the templated life-path-22-connection-style post where one existed.
- `life-path-33` (754 words, GSC 0/1) — "Life Path 33" is a real search query; absorbs the templated life-path-33-connection-style post where one existed.
- `expression-number-compatibility` (662 words, GSC 0/12) — 12 impressions; absorbs destiny-number (same number in numerology).

### Seasonal hubs

- `venus-retrograde-dating` (2036 words, GSC 0/37) — 37 impressions; absorbs the other three Venus-retrograde posts.
- `mercury-retrograde-survival-guide` (834 words, GSC 0/3) — Evergreen Mercury-retrograde hub; absorbs four dated Mercury-retrograde posts.
- `eclipse-season-relationship-turning-points` (1852 words, GSC 0/13) — 13 impressions; evergreen eclipse hub; absorbs 11 dated eclipse posts.
- `saturn-return-relationship-decisions` (2025 words, GSC 0/14) — 14 impressions; absorbs general Saturn return post.
- `libra-season-2026` (1856 words, GSC 0/83) — 83 impressions; substantive (1,856 words).

## Merged (93) — 301 to the stronger post

**→ /blog/zodiac-sign-compatibility-ranked**
- `aquarius-gemini-compatibility` (265 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `aries-leo-compatibility` (383 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `aries-pisces-compatibility` (1057 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `aries-sagittarius-compatibility` (268 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `aries-scorpio-compatibility` (363 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `best-zodiac-matches-for-each-sign-2026` (423 words, GSC 0/1) — Thin duplicate of the ranked pillar.
- `cancer-leo-compatibility` (996 words, GSC 0/1) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `cancer-scorpio-compatibility` (333 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `capricorn-pisces-compatibility` (909 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `capricorn-taurus-compatibility` (260 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `four-elements-fire-earth-air-water-explained` (468 words, GSC 0/0) — Thin (468 words); element compatibility is covered in the pillar.
- `gemini-libra-compatibility` (251 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `gemini-sagittarius-opposites-that-work` (536 words, GSC 0/53) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `leo-aquarius-fixed-signs-big-sparks` (488 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `leo-sagittarius-compatibility` (267 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `libra-capricorn-compatibility` (1188 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `libra-gemini-air-sign-romance` (419 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `most-compatible-zodiac-signs-2026` (255 words, GSC 0/0) — Thin (255 words) duplicate of the ranked pillar.
- `pisces-cancer-compatibility` (222 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `scorpio-capricorn-compatibility` (600 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `scorpio-pisces-compatibility` (995 words, GSC 0/3) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `taurus-cancer-nurturing-pair` (599 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `taurus-scorpio-compatibility` (929 words, GSC 0/2) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `taurus-virgo-compatibility` (239 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `top-10-most-toxic-zodiac-pairings` (383 words, GSC 0/51) — Thin listicle (383 words); hardest matches covered in the pillar.
- `virgo-pisces-logic-intuition-love` (459 words, GSC 0/0) — Sun-sign pair post; pair coverage consolidated into the ranked pillar.
- `zodiac-compatibility-red-flags` (485 words, GSC 0/0) — Thin listicle; covered by pillar.

**→ /blog/eclipse-season-relationship-turning-points**
- `august-2026-eclipse-season-leo` (1465 words, GSC 0/3) — Dated eclipse post; overlaps hub.
- `leo-solar-eclipse-august-12-2026-relationships` (989 words, GSC 0/0) — Dated eclipse post; overlaps hub.
- `lunar-eclipse-pisces-2026` (731 words, GSC 0/1) — Templated AI post.
- `lunar-eclipse-virgo-2026` (669 words, GSC 0/0) — Short AI post, dated.
- `pisces-lunar-eclipse-august-27-2026-relationships` (726 words, GSC 0/1) — Dated eclipse post; duplicate of the Aug 28 post.
- `pisces-lunar-eclipse-august-28-2026-relationship-endings` (1420 words, GSC 0/0) — Dated eclipse post.
- `solar-eclipse-aquarius-2026` (730 words, GSC 0/1) — Templated AI post.
- `solar-eclipse-leo-2026` (729 words, GSC 0/0) — Templated AI post.
- `this-weekend-sky-pisces-eclipse-venus-saturn-mars-cancer` (745 words, GSC 0/1) — Dated weekend forecast.
- `venus-saturn-eclipse-shadow-august-24-2026` (1190 words, GSC 0/0) — Dated one-day forecast.
- `virgo-season-after-eclipse-august-2026-rebuild` (1104 words, GSC 0/0) — Dated eclipse follow-up.

**→ /blog/mercury-retrograde-survival-guide**
- `mercury-retrograde-2026-relationships` (354 words, GSC 0/6) — Thin (354 words), dated.
- `mercury-retrograde-cancer-2026` (734 words, GSC 0/0) — Templated AI post.
- `mercury-retrograde-october-2026-scorpio-libra` (1264 words, GSC 1/17) — Dated window has passed; same advice as the hub.
- `mercury-retrograde-pisces-2026` (734 words, GSC 0/0) — Templated AI post.
- `mercury-retrograde-scorpio-2026` (734 words, GSC 0/0) — Templated AI post.

**→ /blog/twelve-astrological-houses-compatibility-complete-guide**
- `eighth-house-intimacy` (1662 words, GSC 0/0) — Covered by houses hub.
- `eleventh-house-friendship-love` (2318 words, GSC 0/1) — Covered by houses hub.
- `fifth-house-romance` (1483 words, GSC 0/5) — Covered by houses hub.
- `twelve-astrological-houses-explained` (828 words, GSC 0/3) — Older duplicate houses explainer.

**→ /blog/venus-retrograde-dating**
- `venus-retrograde-2026` (731 words, GSC 0/2) — Templated AI post.
- `venus-retrograde-scorpio-libra-2026-relationship-healing` (1250 words, GSC 0/19) — Third Venus-retrograde post on the same window.
- `venus-retrograde-survival-guide-relationship-healing` (1188 words, GSC 0/3) — Fourth Venus-retrograde post on the same window.

**→ /blog/jupiter-signs-compatibility-meaning**
- `jupiter-in-leo-2026` (729 words, GSC 0/0) — Templated AI post.
- `jupiter-retrograde-2026` (681 words, GSC 0/1) — Short dated AI post.
- `jupiter-transits-relationship-growth` (1951 words, GSC 0/2) — Overlaps the Jupiter hub.

**→ /blog/saturn-return-relationship-decisions**
- `saturn-in-aries-2026` (739 words, GSC 0/0) — Templated AI post.
- `saturn-retrograde-2026` (734 words, GSC 0/2) — Short dated AI post.
- `saturn-return-astrology-guide` (844 words, GSC 0/0) — Same topic, shorter.

**→ /blog/group-zodiac-compatibility-friendship-dynamics**
- `friend-group-click` (723 words, GSC 0/0) — Templated AI post; same group-dynamics intent.
- `group-compatibility-roommates` (715 words, GSC 0/0) — Short AI post; same group intent.

**→ /blog/chemistry-vs-compatibility**
- `easy-matches-never-deepen` (2236 words, GSC 0/0) — Same spark-vs-depth question.
- `zodiac-compatibility-myths-debunked` (370 words, GSC 0/1) — Thin (370 words).

**→ /blog/venus-signs-love-language**
- `venus-in-libra-august-10-2026-relationships` (1011 words, GSC 0/0) — Dated one-day forecast.
- `venus-mars-aspects-attraction` (1464 words, GSC 0/0) — Overlaps Venus love-style content; no impressions.

**→ /blog/hard-matches-still-last**
- `7-surprising-compatible-zodiac-pairs` (321 words, GSC 0/9) — Thin listicle (321 words).
- `why-opposites-attract-astrology` (363 words, GSC 0/20) — Thin (363 words); same idea covered in depth.

**→ /blog/how-to-read-your-birth-chart-beginners**
- `astrocartography-relocation-astrology` (854 words, GSC 0/7) — Off-topic for a compatibility site.
- `what-is-a-stellium-astrology` (988 words, GSC 0/1) — Narrow chart-reading subtopic.

**→ /blog/life-path-1**
- `life-path-1-connection-style` (726 words, GSC 0/0) — Templated AI post (~90% identical sentences across the series).

**→ /blog/life-path-2**
- `life-path-2-connection-style` (851 words, GSC 0/0) — Templated AI post (~90% identical sentences across the series).

**→ /blog/life-path-3**
- `life-path-3-connection-style` (724 words, GSC 0/0) — Templated AI post (~90% identical sentences across the series).

**→ /blog/life-path-4**
- `life-path-4-connection-style` (725 words, GSC 0/0) — Templated AI post (~90% identical sentences across the series).

**→ /blog/life-path-5**
- `life-path-5-connection-style` (726 words, GSC 0/1) — Templated AI post (~90% identical sentences across the series).

**→ /blog/life-path-6**
- `life-path-6-connection-style` (758 words, GSC 0/0) — Templated AI post (~90% identical sentences across the series).

**→ /blog/life-path-7**
- `life-path-7-connection-style` (724 words, GSC 0/0) — Templated AI post (~90% identical sentences across the series).

**→ /blog/life-path-8**
- `life-path-8-connection-style` (753 words, GSC 0/1) — Templated AI post (~90% identical sentences across the series).

**→ /blog/life-path-9**
- `life-path-9-connection-style` (879 words, GSC 0/1) — Templated AI post (~90% identical sentences across the series).

**→ /blog/how-to-calculate-life-path-number**
- `master-numbers-11-22-33` (728 words, GSC 0/0) — Templated AI post; master numbers are covered in the how-to.

**→ /blog/expression-number-compatibility**
- `destiny-number-relationships` (715 words, GSC 0/0) — Templated; destiny and expression number are the same number.

**→ /blog/why-birth-time-matters-in-compatibility**
- `exact-mode-vs-sun-sign` (687 words, GSC 0/0) — Same topic (birth time vs Sun sign).

**→ /blog/saturn-in-synastry**
- `saturn-sign-commitment-style` (1588 words, GSC 0/1) — Overlapping Saturn commitment content.

**→ /blog/birth-chart-compatibility-guide**
- `how-to-read-synastry-chart` (1610 words, GSC 0/1) — Same intent (reading two charts).

**→ /blog/seventh-house-partnership-axis**
- `descendant-relationship-mirror` (2002 words, GSC 0/4) — Descendant = 7th house cusp; same axis.

**→ /blog/mercury-signs-communication-style**
- `mercury-in-synastry-communication` (1669 words, GSC 0/6) — Overlapping Mercury communication content.

**→ /blog/north-south-node-astrology**
- `north-node-synastry` (2175 words, GSC 0/2) — Overlapping nodes content.

**→ /blog/vertex-astrology-fated-encounters**
- `vertex-in-synastry` (1994 words, GSC 1/18) — Duplicate Vertex topic.

**→ /blog/chiron-in-relationships**
- `chiron-sign-wounded-healer` (945 words, GSC 0/0) — Duplicate Chiron topic.

**→ /blog/long-term-potential-synastry**
- `mutual-effort-synastry` (2580 words, GSC 0/0) — Overlapping synastry-durability content.

**→ /blog/rising-signs-compatibility-first-impressions**
- `first-date-energy-birth-chart` (2267 words, GSC 1/4) — Same first-impression intent.

**→ /blog/astrology-aspects-explained**
- `birth-chart-aspect-patterns` (919 words, GSC 0/4) — Overlaps aspects explainer.

**→ /blog/relationship-timing-in-astrology**
- `electional-astrology-relationships` (1854 words, GSC 0/0) — Same relationship-timing intent.

**→ /blog/moon-signs-emotional-compatibility**
- `zodiac-signs-that-need-most-emotional-support` (343 words, GSC 0/67) — Thin listicle (343 words); emotional-needs intent.

**→ /blog/what-makes-love-feel-safe**
- `zodiac-compatibility-self-love` (462 words, GSC 0/10) — Thin, generic listicle.

**→ /blog/zodiac-signs-attachment-styles**
- `zodiac-signs-most-likely-to-cheat` (367 words, GSC 0/0) — Thin, sensational listicle.

**→ /blog/planets-in-astrology-guide**
- `black-moon-lilith-astrology` (817 words, GSC 0/1) — Narrow subtopic, 1 impression.

## Removed (20) — 301 to the closest related page

**→ /blog/relationship-timing-in-astrology**
- `neptune-retrograde-2026` (722 words, GSC 0/0) — Templated AI post.
- `pluto-retrograde-2026` (725 words, GSC 0/0) — Templated AI post.
- `saturn-neptune-conjunction-2026` (698 words, GSC 0/1) — Templated AI post.
- `uranus-in-gemini-2026` (709 words, GSC 0/0) — Templated AI post.
- `uranus-retrograde-2026` (722 words, GSC 0/17) — Templated AI post (88% shared sentences).
- `virgo-season-august-23-2026-relationships` (1247 words, GSC 0/4) — Dated one-day forecast.

**→ /how-it-works**
- `how-birth-date-affects-personality-relationships` (530 words, GSC 0/0) — Thin, generic.
- `how-to-read-compatibility-responsibly` (750 words, GSC 0/0) — Low-quality AI post with a broken link; score use is explained on How it works.
- `how-to-use-zodiac-compatibility-in-real-life` (393 words, GSC 0/3) — Thin, generic.
- `what-compatibility-score-means` (212 words, GSC 0/19) — Very thin (212 words); score now explained on How it works and tool pages.
- `when-not-to-use-compatibility` (663 words, GSC 0/4) — Short AI post; covered by How it works.

**→ /blog/zodiac-sign-compatibility-ranked**
- `zodiac-compatibility-breakup-signs` (603 words, GSC 0/14) — Generic sign-by-sign listicle.
- `zodiac-compatibility-gift-guide` (498 words, GSC 0/1) — Off-topic shopping listicle.
- `zodiac-compatibility-long-distance-relationships` (429 words, GSC 0/10) — Thin listicle.
- `zodiac-compatibility-through-the-ages` (368 words, GSC 0/11) — Thin (368 words), generic.

**→ /tools/team-compatibility**
- `compatibility-for-teams` (702 words, GSC 0/2) — Thin AI post (two copies with the same slug).
- `zodiac-compatibility-workplace-career` (289 words, GSC 0/11) — Thin (289 words).

**→ /tools/life-path-compatibility**
- `life-path-vs-zodiac` (724 words, GSC 0/3) — Templated AI post.

**→ /**
- `zodiac-compatibility-quiz-questions` (525 words, GSC 0/2) — Thin quiz post; the calculator is the real tool.

**→ /blog/sun-moon-rising-signs-difference**
- `daily-horoscope-guide` (951 words, GSC 0/1) — Generic explainer (duplicated 4x in data).

## Programmatic pairing pages (144 URLs)

`/blog/<sign>-and-<sign>-compatibility` pages were generated from one template (same paragraphs with sign names swapped). No longer prerendered or in the sitemap; all 144 URLs 301 to `/blog/zodiac-sign-compatibility-ranked`.

## Previously published URLs that were already 404ing (now 301)

- `/blog/best-months-to-start-a-relationship-by-zodiac` → `/blog/relationship-timing-in-astrology`
- `/blog/birth-date-compatibility-vs-zodiac-compatibility` → `/how-it-works`
- `/blog/birth-date-compatibility-without-birth-time` → `/blog/why-birth-time-matters-in-compatibility`
- `/blog/birthday-season-relationship-patterns` → `/blog/same-birthday-compatibility-birthday-twins`
- `/blog/cancer-moon-compatibility` → `/tools/moon-sign-compatibility`
- `/blog/cardinal-fixed-mutable-relationship-compatibility` → `/blog/zodiac-modalities-cardinal-fixed-mutable`
- `/blog/family-compatibility-by-zodiac-sign` → `/blog/zodiac-compatibility-parenting-styles`
- `/blog/friendship-compatibility-by-birth-date` → `/blog/group-zodiac-compatibility-friendship-dynamics`
- `/blog/group-compatibility-how-to-read-results` → `/blog/group-zodiac-compatibility-friendship-dynamics`
- `/blog/high-compatibility-score-meaning` → `/how-it-works`
- `/blog/history-of-astrology-birth-compatibility` → `/blog/zodiac-sign-myths-legends-stories`
- `/blog/how-birth-date-compatibility-is-calculated` → `/how-it-works`
- `/blog/how-to-use-compatibility-results-responsibly` → `/how-it-works`
- `/blog/leo-libra-friendship-compatibility` → `/blog/zodiac-sign-compatibility-ranked`
- `/blog/life-path-1-compatibility` → `/blog/life-path-1`
- `/blog/life-path-2-compatibility` → `/blog/life-path-2`
- `/blog/life-path-3-compatibility` → `/blog/life-path-3`
- `/blog/life-path-4-compatibility` → `/blog/life-path-4`
- `/blog/life-path-5-compatibility` → `/blog/life-path-5`
- `/blog/life-path-6-compatibility` → `/blog/life-path-6`
- `/blog/life-path-7-compatibility` → `/blog/life-path-7`
- `/blog/life-path-8-compatibility` → `/blog/life-path-8`
- `/blog/life-path-9-compatibility` → `/blog/life-path-9`
- `/blog/life-path-number-compatibility-guide` → `/tools/life-path-compatibility`
- `/blog/low-compatibility-score-meaning` → `/how-it-works`
- `/blog/mercury-retrograde-dating-guide` → `/blog/mercury-retrograde-survival-guide`
- `/blog/moon-affects-emotions-human-connection` → `/blog/moon-signs-emotional-compatibility`
- `/blog/moon-sign-vs-sun-sign-compatibility` → `/blog/sun-moon-rising-signs-difference`
- `/blog/relationship-timing-by-birth-date` → `/blog/relationship-timing-in-astrology`
- `/blog/saturn-return-relationship-compatibility` → `/blog/saturn-return-relationship-decisions`
- `/blog/venus-retrograde-relationship-timing` → `/blog/venus-retrograde-dating`
- `/blog/what-is-birth-matching` → `/how-it-works`
- `/blog/why-some-people-feel-familiar-right-away` → `/blog/chemistry-vs-compatibility`
- `/blog/workplace-compatibility-by-birth-date` → `/tools/team-compatibility`
- `/blog/zodiac-elements-love-compatibility` → `/blog/zodiac-sign-compatibility-ranked`
