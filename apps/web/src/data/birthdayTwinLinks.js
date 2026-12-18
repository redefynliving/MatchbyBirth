// Contextual links from related guides into the birthday twin article.
// Each sentence is written for the post it lands in, so the link reads as part
// of the article instead of a generic related-links block.
// Rendered once when posts load; see ./posts/index.js.

const GUIDE = '/blog/same-birthday-compatibility-birthday-twins';

export const BIRTHDAY_TWIN_INSERTS = {
  'group-zodiac-compatibility-friendship-dynamics':
    `<p>Sharing a birthday with someone in the group is a different kind of match again. What a shared birthday does and does not predict is covered in <a href="${GUIDE}">what it means to be a birthday twin</a>.</p>`,
  'zodiac-compatibility-parenting-styles':
    `<p>A parent and child who share a birthday get an extra layer on top of the sign pairing. <a href="${GUIDE}">The birthday twin guide</a> explains what that overlap does and does not tell you.</p>`,
  'twin-flame-astrology-signs':
    `<p>Twin flame is a different idea from a birthday twin, though the names get mixed up. <a href="${GUIDE}">What it means to share a birthday</a> sorts out the second one.</p>`,
  'chemistry-vs-compatibility':
    `<p>Chemistry and compatibility both get easier to talk about when two people share a birthday. <a href="${GUIDE}">What a birthday twin means</a> looks at that overlap and where it still needs the whole chart.</p>`,
  'hard-matches-still-last':
    `<p>Same-birthday pairs are not automatically easy either. <a href="${GUIDE}">The birthday twin meaning guide</a> covers what sharing a birthday predicts, what it does not, and why the work stays the same.</p>`,
  'what-makes-love-feel-safe':
    `<p>Feeling safe rarely comes from a birthday match alone. <a href="${GUIDE}">What it means to be a birthday twin</a> looks at what sharing a birthday does and does not add to being understood.</p>`,
  'vertex-astrology-fated-encounters':
    `<p>Fated-feeling encounters and birthday twins both get called destiny. <a href="${GUIDE}">The birthday twin guide</a> sorts out what a shared birthday really says about two people.</p>`,
  'long-term-potential-synastry':
    `<p>Long-term potential rests on more than a birthday match. <a href="${GUIDE}">What a birthday twin means</a> explains what sharing a birthday adds and what a full synastry read still has to cover.</p>`,
  'sun-moon-rising-signs-difference':
    `<p>Two people born on the same day can still have different Moon and rising signs. <a href="${GUIDE}">The birthday twin meaning guide</a> explains what a shared birthday does and does not tell you.</p>`,
};

export function appendBirthdayTwinLink(slug, html) {
  const insert = BIRTHDAY_TWIN_INSERTS[slug];
  if (!insert || typeof html !== 'string' || html.includes('same-birthday-compatibility-birthday-twins')) return html;
  const faqAt = html.indexOf('<h2>Frequently Asked Questions</h2>');
  if (faqAt > -1) return `${html.slice(0, faqAt)}${insert}\n${html.slice(faqAt)}`;
  return `${html}\n${insert}`;
}
