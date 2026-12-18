import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import posts from '../apps/web/src/data/posts/index.js';
import { prerenderBlogHtml } from '../apps/web/tools/prerender-blog-html.js';
import {
  CRUSH_CONTENT,
  HOME_CONTENT,
  LIFE_PATH_CONTENT,
  MOON_CONTENT,
  buildFaqPageSchema,
  renderExplainerHtml,
} from '../apps/web/src/data/toolPageContent.js';
import { GIFT_CONTENT } from '../apps/web/src/data/giftPageContent.js';
import { getLifePathCompatibility } from '../apps/web/src/lib/lifePath.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist/apps/web');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');

function renderLifePathPairsHtml() {
  const rows = [];
  for (let a = 1; a <= 9; a += 1) {
    for (let b = a; b <= 9; b += 1) {
      const r = getLifePathCompatibility(a, b);
      if (r) rows.push('<tr><td>Life Path ' + a + ' and ' + b + ' compatibility</td><td>' + r.score + '</td><td>' + r.pattern + '</td></tr>');
    }
  }
  return '<h2>Every life path pairing, scored</h2><p>All 45 pairings between root numbers 1 and 9, with the score the calculator uses and the pattern behind it. Master numbers 11, 22 and 33 use the root number (2, 4 and 6) and add two points.</p><table><thead><tr><th>Pairing</th><th>Score</th><th>Pattern</th></tr></thead><tbody>' + rows.join('') + '</tbody></table>';
}

function escapeXml(unsafe) {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

function generateRssFeed() {
  console.log('[SSG] Generating RSS feed...');
  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Match by Birth Blog</title>
  <link>https://matchbybirth.com/blog</link>
  <description>Astrological compatibility, relationship guides, and zodiac pair deep dives.</description>
  <language>en-us</language>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
  <atom:link href="https://matchbybirth.com/feed.xml" rel="self" type="application/rss+xml" />
  ${posts.map(post => `
  <item>
    <title>${escapeXml(post.title)}</title>
    <link>https://matchbybirth.com/blog/${post.slug}</link>
    <guid>https://matchbybirth.com/blog/${post.slug}</guid>
    <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    <description>${escapeXml(post.description)}</description>
  </item>`).join('')}
</channel>
</rss>
`;

  fs.writeFileSync(path.join(DIST_DIR, 'feed.xml'), xml, 'utf8');
  console.log('[SSG] feed.xml written successfully.');
}

function preRenderPages() {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    console.error(`[SSG] Error: Template file not found at ${TEMPLATE_PATH}`);
    process.exit(1);
  }

  const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');

  // Define static pages and their HTML fallback contents
  const pages = [
    {
      route: 'about',
      title: 'About Match by Birth | Compatibility Tool',
      description: 'Learn who Match by Birth is for, what the compatibility calculator does, what it does not claim, and how birth details are handled.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: 'AJ Fox',
        jobTitle: 'Founder & Astrological Researcher',
        url: 'https://matchbybirth.com/about',
        sameAs: [
          'https://matchbybirth.com',
        ],
        description: 'Founder of Match by Birth. Focused on making astrology a practical tool for relationships.',
        worksFor: {
          '@type': 'Organization',
          name: 'Match by Birth',
          url: 'https://matchbybirth.com',
        },
      },
      content: `
        <header>
          <h1>About Match by Birth</h1>
          <p>A clearer way to talk about compatibility.</p>
        </header>
        <article>
          <p>Match by Birth is a private compatibility tool for people who want a quick, readable way to compare birth patterns. It turns birth details into strengths, watch areas, and conversation prompts you can actually use.</p>
          <h2>Who it is for</h2>
          <p>Match by Birth is for people comparing romantic partners, friendships, families, work relationships, or groups.</p>
          <h2>What the tool does</h2>
          <p>The calculator uses birth date, zodiac sign, life path number, and pair or group context to create a compatibility snapshot. Optional birth time and place can refine sign placement for cusp birthdays.</p>
          <h2>What it does not claim</h2>
          <p>Match by Birth does not predict the future, diagnose relationships, promise outcomes, or decide whether someone is right for you. It is better used as entertainment, reflection, and a conversation starter.</p>
          <h2>How privacy works</h2>
          <p>Birth dates are processed for the calculation and are not used for identity profiling. Shared result links use opaque URLs and do not put raw birth details in the address.</p>
          <h2>Support and feedback</h2>
          <p>Questions, corrections, and support requests can be sent to redefynliving@gmail.com.</p>
        </article>
      `
    },
    {
      route: 'how-it-works',
      title: 'How Match by Birth Works | Compatibility Methodology',
      description: 'Learn how Match by Birth uses birth dates, optional birth time and place, zodiac signs, life path numbers, pair mode, and group mode to frame compatibility responsibly.',
      content: `
        <header>
          <p>MBB methodology</p>
          <h1>How Match by Birth works</h1>
          <p>Match by Birth turns birth details into a compatibility snapshot: where a connection may feel easy, where it may catch, and what is worth talking about next. It is a stronger conversation starter, not a prediction system, not a soulmate detector, and not a relationship verdict.</p>
        </header>
        <article>
          <h2>How the reading is assembled</h2>
          <p>MBB first confirms each birth-date pattern: Sun sign, seasonal rhythm, life path number, and basic timing pattern. If time and place are added, Exact Mode can refine signs near a boundary.</p>
          <p>Next, MBB reads the relationship context. A romantic comparison, friendship check, work dynamic, family connection, and group reading are not interpreted the same way.</p>
          <p>Then the system compares strengths and friction: where the patterns naturally support each other and where timing, pace, emotional style, or expectations may need clearer language.</p>
          <p>The final result turns that comparison into one practical next step: a strength to trust, a watch area to name, or a conversation to have earlier.</p>
          <h2>Birth date</h2>
          <p>Date-only results still work. MBB uses each calendar birth date to read Sun sign placement, seasonal rhythm, life path number, and the basic timing pattern between people.</p>
          <h2>Optional time and place</h2>
          <p>Exact Mode is optional. Birth time and selected birth place help when someone was born near a sign boundary, where the same month and day can sometimes point to different signs.</p>
          <h2>Life path number</h2>
          <p>Life path numbers add a second lens for pace, motivation, and default relationship style. They do not replace the birth-date reading; they give the result more texture.</p>
          <h2>Date-only vs. Exact Mode</h2>
          <p>Date-only mode is best for fast readings, most birthdays, and anyone who does not know an exact birth time. Exact Mode is best for cusp birthdays or people who want a more precise Sun sign check.</p>
          <h2>What the score means</h2>
          <p>The score is only the entry point. The interpretation around it explains strengths, watch areas, and the next conversation prompt.</p>
          <h2>What the score is looking at</h2>
          <p>The score looks at natural rhythm, emotional support, communication pace, chemistry and interest, and the watch area most likely to create misunderstanding if nobody names it directly.</p>
          <h2>The MatchByBirth Compatibility Framework</h2>
          <p>Every Match by Birth reading is built on the same five-dimension framework. Each dimension is turned into something usable: a strength to trust, a watch area to name, and one conversation to start earlier.</p>
          <ul>
            <li><strong>Overall Harmony:</strong> The natural elemental and rhythmic flow between two birth-date patterns.</li>
            <li><strong>Emotional Support:</strong> How well each person is likely to read and meet the other's emotional needs.</li>
            <li><strong>Communication Flow:</strong> How easily thoughts, expectations, and decisions move between you.</li>
            <li><strong>Physical Chemistry:</strong> Romantic spark, attraction, and the energetic pull between you.</li>
            <li><strong>Conflict Risk:</strong> Where misunderstandings are most likely, and how to name them early.</li>
          </ul>
          <h2>Example reading</h2>
          <p>Alex and Jordan: 82 overall fit. Strength: strong natural rhythm. Watch area: planning pace. Next step: name the timeline early.</p>
          <p>This does not mean Alex and Jordan are guaranteed to work. It means their birth-date patterns suggest enough overlap for the connection to feel easy quickly, while the useful next conversation is about timing.</p>
          <h2>Pair mode</h2>
          <p>Pair mode focuses on two people and is built for romantic, friendship, work, family, or general connection checks where the goal is to understand what may feel natural, what may need translation, and what to discuss earlier.</p>
          <h2>Group mode</h2>
          <p>Group mode compares every person against every other person, then summarizes the group rhythm. It is useful for friend groups, teams, families, and group trips because one strong or tense pair can change how the whole group feels.</p>
          <h2>Relationship timing</h2>
          <p>Timing notes are written as conversation prompts, not guarantees. The point is not to tell people what will happen. The point is to make the next honest conversation easier to start.</p>
          <h2>Privacy and limits</h2>
          <p>Birth dates are processed for the calculation and are not used for identity profiling. Optional birth time and place help refine sign placement, especially near cusp dates, but date-only readings remain available. Shared result links are opaque and do not expose raw birth details in the URL.</p>
          <p><a href="/#calculator">Try the calculator</a> or <a href="/blog/why-birth-time-matters-in-compatibility">read why birth time matters</a>.</p>
        </article>
      `
    },
    {
      route: 'faq',
      title: 'Frequently Asked Questions | Match by Birth',
      description: 'Answers about birthday twins, how zodiac and life path compatibility scores work, birth time, privacy, the PDF report, and refunds.',
      jsonLd: {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "Do I need an exact birth time?", "acceptedAnswer": {"@type": "Answer", "text": "No. Match by Birth is designed to give you compatibility insights using calendar birth dates alone. If you do have your exact birth time and place, you can toggle \"Exact Mode\" on the calculator to get a highly precise placement of your Sun sign."}}, {"@type": "Question", "name": "What is a birthday twin?", "acceptedAnswer": {"@type": "Answer", "text": "A birthday twin is someone who shares your birthday - the same month and day - whether or not you were born in the same year. Some people use the term only for an exact date match. Our guide to birthday twin meaning explains how rare it is, what birthday twins tend to share, and whether sharing a birthday says anything about compatibility."}}, {"@type": "Question", "name": "Is Match by Birth free?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. The compatibility calculator, group mode, birthday twin guide, and the zodiac and life path tools are free and need no account. The only paid item is the optional 9.99 USD PDF report, which goes deeper into one match."}}, {"@type": "Question", "name": "Are birth dates stored?", "acceptedAnswer": {"@type": "Answer", "text": "No. We respect your privacy. Birth dates are processed transiently in server memory to calculate your compatibility scores and astrological signs, and are immediately discarded. They are never saved to our database or included in sharing links."}}, {"@type": "Question", "name": "How are compatibility scores calculated?", "acceptedAnswer": {"@type": "Answer", "text": "We determine the precise degree of planetary placements on your birth date. Then, we analyze element interactions (Fire, Earth, Air, Water) and aspect patterns to generate compatibility scores across five key areas: Overall Harmony, Emotional Support, Communication Flow, Chemistry, and Conflict Risk."}}, {"@type": "Question", "name": "How accurate is zodiac compatibility?", "acceptedAnswer": {"@type": "Answer", "text": "Sun sign compatibility is a starting point, not a verdict. It describes elemental tendencies - Fire with Air, Earth with Water - and the aspects between two charts. Treat a score as a prompt for conversation and reflection rather than a prediction about whether a relationship will work."}}, {"@type": "Question", "name": "What is the difference between Sun sign and Moon sign compatibility?", "acceptedAnswer": {"@type": "Answer", "text": "Your Sun sign describes core identity and how you show up in the world. Your Moon sign describes emotional needs and how you seek comfort. Two people can have an easy Sun sign match and still clash emotionally, which is why our Moon sign compatibility tool looks at the Moon separately."}}, {"@type": "Question", "name": "What is life path compatibility?", "acceptedAnswer": {"@type": "Answer", "text": "Life path compatibility is a numerology reading based on the digits of your birth date. It compares two life path numbers for shared strengths and friction points. It is a different lens from astrology, and our free life path compatibility calculator shows both side by side."}}, {"@type": "Question", "name": "Can I compare a group of people?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Group Mode allows you to compare 3 to 7 people at the same time. The calculator ranks every unique pair within the group, shows the strongest cosmic relationships, and computes an overall Group Vibe Score. It is useful for families, friend groups, and work teams."}}, {"@type": "Question", "name": "Can I check compatibility with a crush or a coworker?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Use the crush compatibility page for a quick read on a romantic interest, or team compatibility when you want to see how a small group works together. Both use the same birth-date-only input as the main calculator."}}, {"@type": "Question", "name": "How do I share my results with someone?", "acceptedAnswer": {"@type": "Answer", "text": "Every result has a share link that opens the same reading for the person you send it to. The link contains only the result, never your email address, and you can ask us to delete a shared result at any time."}}, {"@type": "Question", "name": "What is the detailed PDF report?", "acceptedAnswer": {"@type": "Answer", "text": "For a one-time purchase of 9.99 USD, you get a comprehensive 9-section PDF report detailing your match. It covers communication patterns, physical chemistry, emotional alignment, conflict resolution styles, and practical relationship guidance. The report is delivered securely to your email."}}, {"@type": "Question", "name": "Is payment secure?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. All payments are processed securely by Stripe, a world-class payment provider. Match by Birth does not store, see, or process your credit card numbers on our servers."}}, {"@type": "Question", "name": "What is your refund policy?", "acceptedAnswer": {"@type": "Answer", "text": "If a report does not arrive or arrives broken, email us and we will resend it or refund it. The refund policy page lists the full terms, including the window for requesting a refund on a delivered report."}}, {"@type": "Question", "name": "How does the weekly forecast subscription work?", "acceptedAnswer": {"@type": "Answer", "text": "If you opt in, we will send you a weekly astrological compatibility guide containing relationship tips, forecasts, and guide articles. It is completely free, and you can unsubscribe at any time with a single click using the link at the bottom of any email."}}]},
      content: `
        <header>
          <h1>Frequently Asked Questions</h1>
          <p>Everything you need to know about Match by Birth.</p>
        </header>
        <section>
          <h2>Do I need an exact birth time?</h2>
          <p>No. Match by Birth is designed to give you compatibility insights using calendar birth dates alone. If you do have your exact birth time and place, you can toggle "Exact Mode" on the calculator to get a highly precise placement of your Sun sign.</p>
          <h2>What is a birthday twin?</h2>
          <p>A birthday twin is someone who shares your birthday - the same month and day - whether or not you were born in the same year. Some people use the term only for an exact date match. Our guide to birthday twin meaning explains how rare it is, what birthday twins tend to share, and whether sharing a birthday says anything about compatibility.</p>
          <h2>Is Match by Birth free?</h2>
          <p>Yes. The compatibility calculator, group mode, birthday twin guide, and the zodiac and life path tools are free and need no account. The only paid item is the optional 9.99 USD PDF report, which goes deeper into one match.</p>
          <h2>Are birth dates stored?</h2>
          <p>No. We respect your privacy. Birth dates are processed transiently in server memory to calculate your compatibility scores and astrological signs, and are immediately discarded. They are never saved to our database or included in sharing links.</p>
          <h2>How are compatibility scores calculated?</h2>
          <p>We determine the precise degree of planetary placements on your birth date. Then, we analyze element interactions (Fire, Earth, Air, Water) and aspect patterns to generate compatibility scores across five key areas: Overall Harmony, Emotional Support, Communication Flow, Chemistry, and Conflict Risk.</p>
          <h2>How accurate is zodiac compatibility?</h2>
          <p>Sun sign compatibility is a starting point, not a verdict. It describes elemental tendencies - Fire with Air, Earth with Water - and the aspects between two charts. Treat a score as a prompt for conversation and reflection rather than a prediction about whether a relationship will work.</p>
          <h2>What is the difference between Sun sign and Moon sign compatibility?</h2>
          <p>Your Sun sign describes core identity and how you show up in the world. Your Moon sign describes emotional needs and how you seek comfort. Two people can have an easy Sun sign match and still clash emotionally, which is why our Moon sign compatibility tool looks at the Moon separately.</p>
          <h2>What is life path compatibility?</h2>
          <p>Life path compatibility is a numerology reading based on the digits of your birth date. It compares two life path numbers for shared strengths and friction points. It is a different lens from astrology, and our free life path compatibility calculator shows both side by side.</p>
          <h2>Can I compare a group of people?</h2>
          <p>Yes. Group Mode allows you to compare 3 to 7 people at the same time. The calculator ranks every unique pair within the group, shows the strongest cosmic relationships, and computes an overall Group Vibe Score. It is useful for families, friend groups, and work teams.</p>
          <h2>Can I check compatibility with a crush or a coworker?</h2>
          <p>Yes. Use the crush compatibility page for a quick read on a romantic interest, or team compatibility when you want to see how a small group works together. Both use the same birth-date-only input as the main calculator.</p>
          <h2>How do I share my results with someone?</h2>
          <p>Every result has a share link that opens the same reading for the person you send it to. The link contains only the result, never your email address, and you can ask us to delete a shared result at any time.</p>
          <h2>What is the detailed PDF report?</h2>
          <p>For a one-time purchase of 9.99 USD, you get a comprehensive 9-section PDF report detailing your match. It covers communication patterns, physical chemistry, emotional alignment, conflict resolution styles, and practical relationship guidance. The report is delivered securely to your email.</p>
          <h2>Is payment secure?</h2>
          <p>Yes. All payments are processed securely by Stripe, a world-class payment provider. Match by Birth does not store, see, or process your credit card numbers on our servers.</p>
          <h2>What is your refund policy?</h2>
          <p>If a report does not arrive or arrives broken, email us and we will resend it or refund it. The refund policy page lists the full terms, including the window for requesting a refund on a delivered report.</p>
          <h2>How does the weekly forecast subscription work?</h2>
          <p>If you opt in, we will send you a weekly astrological compatibility guide containing relationship tips, forecasts, and guide articles. It is completely free, and you can unsubscribe at any time with a single click using the link at the bottom of any email.</p>
        </section>
      `
    },
    {
      route: 'contact',
      title: 'Contact Us | Match by Birth',
      description: 'Get in touch with the Match by Birth team for report support, payment help, privacy requests, corrections, press, or partnership inquiries.',
      content: `
        <header>
          <h1>Contact Us</h1>
          <p>We'd love to hear from you.</p>
        </header>
        <article>
          <h2>Email us</h2>
          <p>The fastest way to reach the Match by Birth team is email:</p>
          <p><strong><a href="mailto:redefynliving@gmail.com">redefynliving@gmail.com</a></strong></p>
          <p>One inbox handles everything below. We typically reply within 1-2 business days.</p>

          <h2>Report delivery and payment help</h2>
          <p>If you purchased a compatibility report and something went wrong - a missing or broken report link, a wrong email address at checkout, or a charge you don't recognize - email us with:</p>
          <ul>
            <li>The email address used at checkout</li>
            <li>The report link if you have it (check your inbox and spam folder first)</li>
            <li>The approximate date of purchase</li>
          </ul>
          <p>Payments are processed by Stripe, so we never see your card number - but we can resend report links, fix delivery emails, and review refund requests. See our <a href="/refund-policy">refund policy</a> and <a href="/report-delivery">report delivery</a> pages for the details.</p>

          <h2>Account, results, and email preferences</h2>
          <p>Questions about a saved or shared result? Paste the result link into your email so we can find it. Every marketing email we send includes a one-click unsubscribe link at the bottom; if anything about your subscription looks wrong, forward the email you received and we'll sort it out.</p>

          <h2>Privacy requests</h2>
          <p>You can ask us to delete a shared result, a purchased report, or your email from our systems at any time. Send the relevant link or address to <a href="mailto:redefynliving@gmail.com">redefynliving@gmail.com</a> and read the <a href="/privacy">privacy policy</a> for exactly what we store and why.</p>

          <h2>Corrections and content feedback</h2>
          <p>We publish guides on birthday twins, zodiac compatibility, moon signs, and life path numbers. If something in a guide is wrong, out of date, or explained badly, tell us the page URL and the sentence you mean. We correct errors in the article and note the update date at the top of the page.</p>
          <p>We are not a clinical, legal, or financial service, so we cannot give advice about a specific relationship, a diagnosis, or a legal dispute - but we are glad to point you to the right guide.</p>

          <h2>Press, partnerships, and link requests</h2>
          <p>Writers, editors, and directory owners are welcome to get in touch. If you are adding Match by Birth to a roundup or resource list, here is what you need:</p>
          <ul>
            <li>Name: Match by Birth</li>
            <li>URL: https://matchbybirth.com/</li>
            <li>One-line description: Match by Birth shows what your birthday says about you and the people you share it with - birthday twin meaning, zodiac compatibility, and free birth chart tools.</li>
            <li>Best link for a birthday twin roundup: https://matchbybirth.com/blog/same-birthday-compatibility-birthday-twins</li>
            <li>Best link for a calculator roundup: https://matchbybirth.com/tools/life-path-compatibility</li>
          </ul>
          <p>For interviews or data questions, put "press" in the subject line and we will reply with quotes or figures within two business days.</p>

          <h2>Bugs and feedback</h2>
          <p>Something broken or confusing? Tell us the page URL, what you expected, what happened instead, and your device and browser. Feedback about readings, guides, and features is genuinely welcome - this site improves one email at a time.</p>

          <h2>Before you write</h2>
          <p>Many quick questions - birth time, privacy, how scores are calculated, refunds, and what a birthday twin is - are already answered on the <a href="/faq">FAQ page</a>. If your question is not there, email us and we will add it.</p>
        </article>
      `
    },
    {
      route: 'privacy',
      title: 'Privacy Policy | Match by Birth',
      description: 'How Match by Birth processes calculator, result, payment, email, analytics, and advertising data - and how to ask us to delete yours.',
      content: `
        <header>
          <h1>Privacy Policy</h1>
          <p>Last Updated: September 28, 2026</p>
        </header>
        <article>
          <p>At Match by Birth, we take your privacy seriously. Birth dates are processed to calculate your result, but they are not stored in our database or included in new share links. This policy explains what we collect, what we never collect, and who handles what.</p>

          <h2>1. Information you provide</h2>
          <p>The free calculator receives display names or aliases and birth dates. If you purchase a report or opt into updates, we also receive your email address. Payment card information is collected directly by Stripe and is never handled by Match by Birth.</p>

          <h2>2. Calculator processing and saved results</h2>
          <p>Names and birth dates are transmitted securely to our calculation endpoint. Birth dates are used transiently to determine signs and scores, then discarded. We store a sanitized result containing display names, signs, scores, interpretations, and an opaque sharing identifier. Unpaid shared results expire after approximately 90 days. Purchased results and reports are retained so the buyer can revisit them, unless deletion is requested.</p>

          <h2>3. Private sharing</h2>
          <p>New result URLs contain a random share identifier rather than names or birth dates. Anyone who receives that link can view the sanitized result, so only share it with people you trust.</p>

          <h2>4. Purchases and reports</h2>
          <p>Stripe processes checkout and payment data. We store the checkout status, amount, currency, delivery email, and provider identifiers needed to fulfill or refund the purchase. Anthropic receives the sanitized signs, scores, and display names needed to generate a paid report; it does not receive birth dates or your email address. Resend receives the delivery email and completed report.</p>

          <h2>5. Optional marketing email</h2>
          <p>Report delivery does not automatically enroll you in marketing. Marketing consent is optional and unchecked by default. If you opt in, we retain your email until you unsubscribe or request deletion. Every marketing email includes a one-click unsubscribe link.</p>

          <h2>6. Analytics and cookies</h2>
          <p>We use Vercel Analytics to measure aggregate events such as calculations, shares, checkout starts, and completed report delivery. With your consent, we also use Microsoft Clarity to understand page interactions such as clicks, scrolling, and navigation. Analytics events do not include names, birth dates, emails, or private result tokens.</p>

          <h2>7. Advertising</h2>
          <p>We display ads served by Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this and other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visit to Match by Birth and/or other sites on the internet. You can opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads">Google Ads Settings</a>, and you can learn more at <a href="https://policies.google.com/technologies/ads">Google's advertising privacy page</a>.</p>

          <h2>8. Service providers</h2>
          <p>Vercel: website hosting, server functions, and aggregate analytics. Microsoft Clarity: consent-based website interaction analytics. Supabase: secure database storage. Stripe: payment processing. Anthropic: paid report generation using sanitized result data. Resend: transactional and opted-in email delivery. Google AdSense: advertising.</p>

          <h2>9. Your choices and rights</h2>
          <p>You may ask us to delete a shared result, purchased report, purchase email, or marketing subscription. Send the relevant result or report link and your request to <a href="mailto:redefynliving@gmail.com">redefynliving@gmail.com</a>. We may ask for reasonable verification before deleting purchase records.</p>

          <h2>10. Security and children</h2>
          <p>We use access controls, encrypted connections, private report tokens, and restricted server credentials. No online system is risk-free. Match by Birth is not directed to children under 13, and children should not submit personal information.</p>

          <h2>11. Contact</h2>
          <p>Privacy questions may be sent to <a href="mailto:redefynliving@gmail.com">redefynliving@gmail.com</a>.</p>
        </article>
      `
    },
    {
      route: 'terms',
      title: 'Terms of Service | Match by Birth',
      description: 'Terms of Service for using Match by Birth.',
      content: `
        <header>
          <h1>Terms of Service</h1>
          <p>Last Updated: June 9, 2026</p>
        </header>
        <article>
          <p>Welcome to Match by Birth. By using our website, you agree to these terms.</p>
          <h2>Astrological Disclaimers</h2>
          <p>Our service provides entertainment and relationship insights based on classical astrology. It should not be used as a substitute for professional counseling, legal, medical, or financial advice.</p>
          <h2>User Behavior</h2>
          <p>You agree to use our compatibility calculator responsibly and not to scrape content or abuse our APIs.</p>
        </article>
      `
    },
    {
      route: 'disclaimers',
      title: 'Disclaimers | Match by Birth',
      description: 'Important disclaimers about the use of our astrological compatibility calculator.',
      content: `
        <header>
          <h1>Disclaimers</h1>
        </header>
        <article>
          <p>Match by Birth is an astrological compatibility tool. Astrological readings are subjective and provided for insight, guidance, and entertainment purposes only.</p>
          <p>We do not guarantee any relationship outcomes or compatibility accuracy in real-world situations. Relationships require mutual effort, communication, and commitment regardless of cosmic configurations.</p>
        </article>
      `
    },
    {
      route: 'refund-policy',
      title: 'Refund Policy | Match by Birth',
      description: 'Refund and support policy for paid Match by Birth compatibility reports.',
      content: `
        <header>
          <p>Paid reports</p>
          <h1>Refund Policy</h1>
          <p>Last updated: July 5, 2026</p>
        </header>
        <article>
          <h2>What you are buying</h2>
          <p>A paid Match by Birth report is a one-time digital compatibility report delivered by private link and email. It expands the free result into strengths, friction points, communication notes, a watch area, and practical conversation prompts.</p>
          <h2>When refunds are available</h2>
          <p>Email redefynliving@gmail.com if you paid and did not receive access, received a broken report link, were charged incorrectly, or the report could not be generated.</p>
          <h2>When refunds may not apply</h2>
          <p>Because reports are digital goods delivered after checkout, refunds are not guaranteed simply because a reading is not the answer someone hoped for. Match by Birth is designed for reflection and conversation, not certainty, prediction, or a relationship verdict.</p>
          <h2>How fast support replies</h2>
          <p>We review report and payment support requests as quickly as possible, usually within 1-2 business days. If a technical issue blocked delivery, we will restore access, resend the private link, or help with a refund.</p>
        </article>
      `
    },
    {
      route: '',
      title: HOME_CONTENT.seoTitle,
      description: HOME_CONTENT.seoDescription,
      jsonLd: buildFaqPageSchema(HOME_CONTENT),
      content: `
        <main class="flex-1 bg-background">
          <section class="brand-hero relative overflow-hidden py-16 md:py-24">
            <div class="content-container relative z-10">
              <div class="mx-auto mb-10 max-w-3xl text-center md:mb-12">
                <p class="mb-5 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-primary">Free birth date compatibility calculator</p>
                <h1 class="mx-auto max-w-2xl text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-foreground md:text-[3.25rem]">Discover your birth date compatibility.</h1>
                <p class="mx-auto mt-5 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">Compare two people or a group. Get a compatibility score and a clear breakdown in seconds.</p>
                <div class="mt-5 flex flex-wrap justify-center gap-2">
                  <a href="/gift-compatibility-report" class="inline-flex items-center justify-center rounded-full border border-primary/20 bg-card/80 px-4 py-2 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-primary/5">Gift a report &rarr;</a>
                  <a href="/tools/crush-birthday-compatibility" class="inline-flex items-center justify-center rounded-full border border-primary/20 bg-card/80 px-4 py-2 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-primary/5">Crush birthday compatibility &rarr;</a>
                  <a href="/tools/life-path-compatibility" class="inline-flex items-center justify-center rounded-full border border-primary/20 bg-card/80 px-4 py-2 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-primary/5">Life path compatibility &rarr;</a>
                  <a href="/tools/moon-sign-compatibility" class="inline-flex items-center justify-center rounded-full border border-primary/20 bg-card/80 px-4 py-2 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-primary/5">Moon sign compatibility &rarr;</a>
                </div>
              </div>
              <div id="calculator" class="mx-auto max-w-xl rounded-2xl border border-border bg-card p-6 shadow-sm">
                <h2 class="mb-4 text-lg font-semibold text-foreground">Compare two birth dates</h2>
                <form class="space-y-4" onsubmit="return false;">
                  <div>
                    <label class="mb-1 block text-sm font-medium text-foreground">Person 1 name</label>
                    <input type="text" placeholder="Alex" class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label class="mb-1 block text-sm font-medium text-foreground">Person 1 birth date</label>
                    <input type="date" class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label class="mb-1 block text-sm font-medium text-foreground">Person 2 name</label>
                    <input type="text" placeholder="Jordan" class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label class="mb-1 block text-sm font-medium text-foreground">Person 2 birth date</label>
                    <input type="date" class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
                  </div>
                  <button type="button" class="w-full rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary/90">See compatibility</button>
                </form>
              </div>
            </div>
          </section>
          <section class="content-container mx-auto max-w-3xl py-12">
            ${renderExplainerHtml(HOME_CONTENT)}
            <p><a href="/how-it-works">Read the full methodology</a> or browse the <a href="/blog">compatibility guides</a>.</p>
          </section>
        </main>
      `,
    },
    {
      route: 'report-delivery',
      title: 'Report Delivery | Match by Birth',
      description: 'How paid Match by Birth compatibility reports are generated, delivered, and handled privately.',
      content: `
        <header>
          <p>Private paid reports</p>
          <h1>How report delivery works</h1>
          <p>Paid reports are designed to be clear, private, and useful without turning compatibility into a verdict.</p>
        </header>
        <article>
          <h2>What the report includes</h2>
          <p>The paid report expands your free compatibility result into nine sections: strengths, friction, communication, emotional style, stability, growth, practical advice, what to try more of, and what to watch for.</p>
          <h2>How delivery happens</h2>
          <p>After Stripe checkout, Match by Birth prepares the report and sends a private report link to the checkout email. The success page also checks for the report and redirects you when it is ready.</p>
          <h2>What data is used</h2>
          <p>The report uses sanitized compatibility data: display names, signs, elements, scores, relationship type, and the result summary. Birth dates and the checkout email are not sent to the AI provider. Payment details are handled by Stripe.</p>
          <h2>If something goes wrong</h2>
          <p>If the first report attempt fails, delivery is retried automatically. If you paid but cannot access the report, email redefynliving@gmail.com with your checkout email and any result link you have.</p>
        </article>
      `
    },
    {
      route: 'premium',
      title: 'Weekly Match Intel | Match by Birth',
      description: 'Get weekly Match by Birth compatibility notes by email, with private delivery, unsubscribe controls, and practical relationship prompts.',
      content: `
        <header>
          <h1>Weekly Match Intel</h1>
          <p>Get practical compatibility notes delivered to your inbox.</p>
        </header>
        <article>
          <p>Subscribe to receive weekly timing notes, relationship prompts, and compatibility guides. This is reflection content, not professional advice. Unsubscribe anytime.</p>
          <p>One-time compatibility reports are delivered by private link and email after Stripe checkout. Birth dates and checkout emails are not sent to the AI provider.</p>
          <h2>Plan</h2>
          <p>Weekly Match Intel is a recurring membership priced at $9.99 per month, billed monthly and cancelable anytime. The free compatibility calculator stays free.</p>
          <script type="application/ld+json">
          {
            "@context": "https://schema.org",
            "@type": "Product",
            "name": "Weekly Match Intel",
            "description": "A recurring Match by Birth membership with weekly compatibility notes, private saved-result connection, and practical relationship prompts. Birth dates are not stored.",
            "brand": { "@type": "Brand", "name": "Match by Birth" },
            "url": "https://matchbybirth.com/premium",
            "offers": {
              "@type": "Offer",
              "price": "9.99",
              "priceCurrency": "USD",
              "availability": "https://schema.org/InStock",
              "priceSpecification": {
                "@type": "UnitPriceSpecification",
                "price": "9.99",
                "priceCurrency": "USD",
                "billingDuration": "P1M",
                "unitText": "month"
              },
              "url": "https://matchbybirth.com/premium",
              "seller": { "@type": "Organization", "name": "Match by Birth", "url": "https://matchbybirth.com" }
            }
          }
          </script>
        </article>
      `
    },
    {
      route: 'sample-report',
      title: 'Sample Compatibility Report | Match by Birth',
      description: 'Preview a Match by Birth paid compatibility report before checkout, including strengths, friction, communication, watch area, and one practical conversation prompt.',
      content: `
        <header>
          <p>Sample report</p>
          <h1>Alex & Jordan</h1>
          <p>Preview the kind of private paid report Match by Birth creates from a compatibility result.</p>
        </header>
        <article>
          <h2>Alex &amp; Jordan score 86</h2>
          <p>Chemistry is highest at 90. Stability is lowest at 76. The easy start is believable; the question is whether Alex and Jordan can make it dependable.</p>
          <p>Run a private comparison first. Review the free result, then decide whether the full $9.99 report is worth opening.</p>
          <p><a href="/#calculator">Run a private comparison</a></p>
          <h2>Report snapshot</h2>
          <p>Score: 86%. Strongest area: Chemistry. Watch area: Stability. Say this first: "I think chemistry is where this feels easiest, but stability is the part we should name early instead of guessing."</p>
          <h2>Where this feels easiest</h2>
          <p>Chemistry scores 90 and communication follows at 88. Alex is likely to make interest obvious. Jordan is likely to keep the exchange moving with questions, jokes, and quick replies.</p>
          <h2>Where the same problem may repeat</h2>
          <p>Stability is the low score at 76. A canceled plan can turn into an argument about commitment when the original problem was simply that the plan was never firm.</p>
        </article>
      `
    },
    {
      route: 'tools/crush-birthday-compatibility',
      title: CRUSH_CONTENT.seoTitle,
      description: CRUSH_CONTENT.seoDescription,
      jsonLd: buildFaqPageSchema(CRUSH_CONTENT),
      content: `
        <header>
          <p>Private birthday compatibility check</p>
          <h1>Crush Birthday Compatibility</h1>
          <p>Enter your birthday and theirs. See the connection pattern in seconds: where it flows, where it may catch, and what to talk about next.</p>
          <p><a href="/tools/crush-birthday-compatibility#calculator">Open the calculator</a></p>
        </header>
        <article>
          <h2>What this checks</h2>
          <p>Match by Birth compares two birth dates to frame natural rhythm, possible friction, and one useful next conversation prompt. It is designed for quick reflection, not a relationship verdict.</p>
          ${renderExplainerHtml(CRUSH_CONTENT)}
          <p>Read <a href="/how-it-works">how Match by Birth works</a> or browse the <a href="/blog">compatibility guides</a>.</p>
        </article>
      `
    },
    {
      route: 'tools/life-path-compatibility',
      title: LIFE_PATH_CONTENT.seoTitle,
      description: LIFE_PATH_CONTENT.seoDescription,
      jsonLd: buildFaqPageSchema(LIFE_PATH_CONTENT),
      content: `
        <header>
          <p>Free birth date numerology calculator</p>
          <h1>Life Path Compatibility Calculator & Number Chart</h1>
          <p>Compare two birth dates, see both Life Path numbers, and get a relationship pattern, watch area, and practical conversation prompt.</p>
          <p><a href="/tools/life-path-compatibility#calculator">Compare two Life Path numbers</a></p>
        </header>
        <article>
          <h2>Compare two people or find one number</h2>
          <p>This free Life Path compatibility calculator compares two birth dates by default. You can also switch modes to use it as a Life Path number calculator for one person.</p>
          <h2>What is a life path number?</h2>
          <p>A life path number is a numerology shorthand made from the digits in a birth date. On Match by Birth, it is used as one reflection layer beside zodiac and birthday-based compatibility.</p>
          <h2>Life path meanings</h2>
          <p>The root numbers describe patterns like independence, emotional attunement, creative expression, structure, freedom, care, depth, focus, and compassion. Master numbers add a stronger layer of sensitivity, responsibility, or devoted care.</p>
          <h2>Life Path number compatibility chart</h2>
          <p>Life Path 1 tends to flow more easily with 3, 5, and 8, while pairings with 4, 6, and 7 may need more translation. Life Path 2 tends to flow with 4, 6, and 9. Life Path 3 tends to flow with 1, 5, and 9. Life Path 4 tends to flow with 2, 6, and 8. Life Path 5 tends to flow with 1, 3, and 9. Life Path 6 tends to flow with 2, 4, and 9. Life Path 7 tends to flow with 4, 6, and 9. Life Path 8 tends to flow with 1, 4, and 6. Life Path 9 tends to flow with 2, 3, and 6.</p>
          <h2>Life Path 1 and 4 compatibility</h2>
          <p>Life Path 1 and 4 can feel productive but firm: 1 pushes for movement while 4 protects structure. The pairing works best when both people agree on who leads, what stays flexible, and which promises cannot move.</p>
          ${renderLifePathPairsHtml()}
          ${renderExplainerHtml(LIFE_PATH_CONTENT)}
          <h2>Related guides</h2>
          <p>Read the <a href="/blog/how-to-calculate-life-path-number">how to calculate your Life Path number</a>, read <a href="/blog/life-path-in-friendships">Life Path numbers in friendships</a>, or see <a href="/blog/expression-number-compatibility">Expression number compatibility</a>.</p>
          <p>Read <a href="/how-it-works">how Match by Birth works</a> or try the <a href="/tools/crush-birthday-compatibility">crush birthday compatibility calculator</a>.</p>
        </article>
      `
    },
    {
      route: 'tools/moon-sign-compatibility',
      title: MOON_CONTENT.seoTitle,
      description: MOON_CONTENT.seoDescription,
      jsonLd: buildFaqPageSchema(MOON_CONTENT),
      content: `
        <header>
          <p>Emotional astrology calculator</p>
          <h1>Moon Sign Calculator &amp; Compatibility</h1>
          <p>Find your Moon sign, then compare two people to see emotional needs, the natural rhythm, the watch area, and one useful conversation prompt.</p>
          <p><a href="/tools/moon-sign-compatibility#calculator">Open the calculator</a></p>
        </header>
        <article>
          <h2>Find your Moon sign or compare two people</h2>
          <p>This page works as a Moon sign calculator for one person and a Moon sign compatibility calculator for two people.</p>
          ${renderExplainerHtml(MOON_CONTENT)}
          <p>Read the <a href="/blog/moon-signs-emotional-compatibility">Moon sign emotional compatibility guide</a>, try the <a href="/tools/life-path-compatibility">Life Path compatibility calculator</a>, or check <a href="/tools/crush-birthday-compatibility">crush birthday compatibility</a>.</p>
        </article>
      `
    },
    {
      route: 'gift-compatibility-report',
      title: GIFT_CONTENT.seoTitle,
      description: GIFT_CONTENT.seoDescription,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: GIFT_CONTENT.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
      content: `
        <header>
          <p>${GIFT_CONTENT.eyebrow}</p>
          <h1>${GIFT_CONTENT.h1}</h1>
          <p>${GIFT_CONTENT.intro}</p>
          <p><a href="/gift-compatibility-report#calculator">Start with their two birthdays</a></p>
        </header>
        <article>
          <h2>${GIFT_CONTENT.offers.heading}</h2>
          <p>${GIFT_CONTENT.offers.intro}</p>
          <h3>${GIFT_CONTENT.offers.single.title}: ${GIFT_CONTENT.offers.single.price}</h3>
          <p>${GIFT_CONTENT.offers.single.body}</p>
          <h3>${GIFT_CONTENT.offers.pack.title}: ${GIFT_CONTENT.offers.pack.price}</h3>
          <p>${GIFT_CONTENT.offers.pack.compare} ${GIFT_CONTENT.offers.pack.body}</p>
          <h2>How the gift works</h2>
          <ol>${GIFT_CONTENT.steps.map(([title, body]) => `<li><strong>${title}.</strong> ${body}</li>`).join('')}</ol>
          <h2>${GIFT_CONTENT.whoHeading}</h2>
          ${GIFT_CONTENT.who.map(([title, body]) => `<h3>${title}</h3><p>${body}</p>`).join('')}
          <h2>What is inside the report</h2>
          <p>${GIFT_CONTENT.insideIntro}</p>
          <ol>${GIFT_CONTENT.inside.map((item) => `<li>${item}</li>`).join('')}</ol>
          <h2>Gift questions</h2>
          ${GIFT_CONTENT.faq.map((item) => `<h3>${item.question}</h3><p>${item.answer}</p>`).join('')}
          <p>Read the <a href="/sample-report">sample report</a>, <a href="/report-delivery">report delivery</a> and <a href="/refund-policy">refund policy</a>.</p>
        </article>
      `
    },
    {
      route: 'tools/team-compatibility',
      title: 'Team Compatibility Calculator | Match by Birth',
      description: 'Compare your work team by birth date. See the group rhythm, collaboration strengths, and where friction may show — free, no signup.',
      content: `
        <header>
          <p>Group compatibility for work teams</p>
          <h1>Team Compatibility Calculator</h1>
          <p>Add 3 to 7 teammates by name and birth date. Match by Birth scores every pair, ranks them, and averages them into one team score.</p>
          <p><a href="/tools/team-compatibility#calculator">Open the calculator</a></p>
        </header>
        <article>
          <h2>How the team score works</h2>
          <p>Each pair is scored the same way as the main calculator: Sun-sign elements set a starting range and five areas (chemistry, communication, stability, growth and emotional intuition) are adjusted using both birth dates. The team score is the average of every pair, and the result points out the strongest pair and the pair that needs the most attention.</p>
          <h2>Is this a performance review?</h2>
          <p>No. Team compatibility points to working styles and collaboration patterns, not ability or fit. Use it as a conversation tool, not a verdict.</p>
          <h2>Do I need everyone's birth time?</h2>
          <p>No. Names and birth dates are enough to start. Birth time and place are optional for a more precise Sun sign check near a sign boundary.</p>
          <p>Read <a href="/how-it-works">how Match by Birth works</a>.</p>
        </article>
      `
    },
    {
      route: 'daily-horoscope',
      title: 'Daily Horoscope | Match by Birth',
      description: 'Get your daily horoscope for all 12 zodiac signs. Todays astrological transits and what they mean for your love, career, and energy.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Daily Horoscope | Match by Birth',
        description: 'Daily horoscope for all 12 zodiac signs with transit-based insights.',
        url: 'https://matchbybirth.com/daily-horoscope',
      },
      content: `
        <header>
          <p>Daily astrology</p>
          <h1>Daily Horoscope</h1>
          <p>Today's astrological transits and what they mean for your sign. Use these themes as a lens for the day, not as a prediction.</p>
        </header>
        <article>
          <h2>Today's Transits</h2>
          <p>The Moon continues its journey through the zodiac, activating different emotional needs for each sign. Fast-moving planets (Mercury, Venus, Mars) shape communication, love, and initiative. Use these themes to be more intentional today.</p>

          <h2>Aries (March 21 – April 19)</h2>
          <p>Today brings a surge of energy to your career sector. You may feel ambitious and ready to take on new challenges. In relationships, your directness is an asset — just be mindful of coming on too strong. A conversation that has been postponed is worth having now.</p>

          <h2>Taurus (April 20 – May 20)</h2>
          <p>Stability is your theme today. You may feel drawn to routines and comfort. In love, small gestures speak louder than grand declarations. Financially, it is a good day to review your budget rather than make impulsive purchases.</p>

          <h2>Gemini (May 21 – June 21)</h2>
          <p>Communication flows easily today. Conversations that felt stuck may suddenly move forward. In relationships, curiosity keeps things interesting. Ask questions. Listen to the answers. A short trip or change of scenery refreshes your perspective.</p>

          <h2>Cancer (June 21 – July 22)</h2>
          <p>Emotions run deep today. You may feel more sensitive than usual — this is data, not a flaw. In relationships, vulnerability strengthens connection. At home, small improvements to your space make you feel more settled.</p>

          <h2>Leo (July 23 – August 22)</h2>
          <p>Your natural charisma is amplified today. People are drawn to your energy. In love, generosity and warmth attract the right attention. Creatively, this is a good day to start something new or share your work with others.</p>

          <h2>Virgo (August 23 – September 22)</h2>
          <p>Details matter today. Your analytical skills are sharp, making it a good day for problem-solving and organization. In relationships, practical acts of service show you care. Health-wise, small improvements to your routine pay off.</p>

          <h2>Libra (September 23 – October 22)</h2>
          <p>Harmony is your focus today. You may feel motivated to resolve conflicts and strengthen partnerships. In love, compromise and fairness deepen connection. Aesthetically, beautifying your environment lifts your mood.</p>

          <h2>Scorpio (October 23 – November 21)</h2>
          <p>Intensity is your superpower today. You see beneath the surface and are not afraid of depth. In relationships, honesty — even when it is uncomfortable — builds trust. Financially, research before committing.</p>

          <h2>Sagittarius (November 22 – December 21)</h2>
          <p>Adventure calls today. You may feel restless and drawn to new experiences. In relationships, give your partner space to roam — freedom strengthens your bond. Learning something new expands your horizons.</p>

          <h2>Capricorn (December 22 – January 19)</h2>
          <p>Discipline and ambition are highlighted today. You are willing to do the work that others avoid. In relationships, loyalty and consistency matter more than drama. Career-wise, steady progress toward your goals is favored.</p>

          <h2>Aquarius (January 20 – February 18)</h2>
          <p>Originality and community are your themes today. You may feel pulled toward collaborative projects or causes. In relationships, friendship is the foundation — share ideas, not just feelings. A small experiment in how you connect pays off.</p>

          <h2>Pisces (February 19 – March 20)</h2>
          <p>Intuition runs high today. You may sense what others need before they say it. In love, gentle check-ins beat big conversations. Creatively, let something unfinished simmer rather than forcing a conclusion.</p>

          <h2>Use it as a lens</h2>
          <p>A daily horoscope is a prompt for attention, not a script. The useful move is to notice one theme that fits and act on it — name the postponed conversation, send the small gesture, protect the routine that steadies you.</p>
          <p>See your own pattern underneath the signs: <a href="/#calculator">run a private compatibility check</a> or read the <a href="/blog/moon-signs-emotional-compatibility">Moon sign guide</a>.</p>
        </article>
      `,
    },
    {
      route: 'weekly-horoscope',
      title: 'Weekly Horoscope | Match by Birth',
      description: 'Get your weekly horoscope for all 12 zodiac signs. This weeks astrological weather and what it means for your love, work, and energy.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Weekly Horoscope | Match by Birth',
        description: 'Weekly horoscope for all 12 zodiac signs with transit-based insights.',
        url: 'https://matchbybirth.com/weekly-horoscope',
      },
      content: `
        <header>
          <p>Weekly astrology</p>
          <h1>Weekly Horoscope</h1>
          <p>This week's astrological weather and what it means for your sign. Use these themes as a lens for the week, not as a prediction.</p>
        </header>
        <article>
          <h2>This Week's Weather</h2>
          <p>The week's slower planets set a backdrop; the faster ones (Mercury, Venus, Mars) create the daily texture. Watch for one repeating theme in your sign and let it guide the conversations worth having.</p>

          <h2>Aries (March 21 – April 19)</h2>
          <p>A week for momentum. Career and visibility move if you initiate. In love, lead with honesty about what you want; avoid the too-strong start that makes someone brace instead of lean in.</p>

          <h2>Taurus (April 20 – May 20)</h2>
          <p>A week for steadying. Routines and small comforts reset your nervous system. In love, consistency speaks; one reliable gesture outperforms a grand plan you may not keep.</p>

          <h2>Gemini (May 21 – June 21)</h2>
          <p>A week for movement in conversation. Stuck talks loosen if you ask and actually listen. In love, curiosity is the connector — trade questions, not monologues.</p>

          <h2>Cancer (June 21 – July 22)</h2>
          <p>A week for feelings close to the surface. Protect your space; small home improvements ground you. In love, naming the sensitivity early prevents it reading as distance.</p>

          <h2>Leo (July 23 – August 22)</h2>
          <p>A week for shine. Your warmth draws the right attention. In love, generosity lands; creatively, start the thing you keep describing.</p>

          <h2>Virgo (August 23 – September 22)</h2>
          <p>A week for order. Problems yield to method. In love, service is how you say care; health routines compound if you start small.</p>

          <h2>Libra (September 23 – October 22)</h2>
          <p>A week for balance. Repair a frayed partnership; fairness deepens it. In love, compromise is closeness, not loss.</p>

          <h2>Scorpio (October 23 – November 21)</h2>
          <p>A week for depth. Surface-level talks bore you; go under. In love, hard honesty builds trust faster than smooth evasion.</p>

          <h2>Sagittarius (November 22 – December 21)</h2>
          <p>A week for range. Restlessness is data — give it direction. In love, space is glue; don't mistake autonomy for withdrawal.</p>

          <h2>Capricorn (December 22 – January 19)</h2>
          <p>A week for building. Quiet progress beats loud starts. In love, loyalty shown through follow-through matters more than drama.</p>

          <h2>Aquarius (January 20 – February 18)</h2>
          <p>A week for the collective. Collaboration pulls you forward. In love, friendship first; share the idea, not just the feeling.</p>

          <h2>Pisces (February 19 – March 20)</h2>
          <p>A week for intuition. You read the room before it speaks. In love, a soft check-in beats a heavy talk; let unfinished things breathe.</p>

          <h2>Use it as a lens</h2>
          <p>A weekly horoscope is a prompt for attention across seven days, not a forecast. Pick one theme, act on it once, and notice what shifts.</p>
          <p>See your own pattern underneath the signs: <a href="/#calculator">run a private compatibility check</a> or read the <a href="/blog/moon-signs-emotional-compatibility">Moon sign guide</a>.</p>
        </article>
      `,
    },
    {
      route: '404',
      title: 'Page Not Found | Match by Birth',
      description: 'The page you are looking for does not exist.',
      content: `
        <header>
          <h1>Page not found</h1>
          <p>We could not find the page you were looking for.</p>
        </header>
        <article>
          <h2>This page does not exist</h2>
          <p>The link may be outdated, mistyped, or pointing to something we have removed.</p>
          <h2>Try these instead</h2>
          <ul>
            <li><a href="/">Go to the calculator</a></li>
            <li><a href="/blog">Browse the blog</a></li>
            <li><a href="/about">Read about Match by Birth</a></li>
            <li><a href="/faq">Check the FAQ</a></li>
          </ul>
          <p>If you believe this is an error, email <a href="mailto:redefynliving@gmail.com">redefynliving@gmail.com</a>.</p>
        </article>
      `,
      is404: true,
    },
  ];

  // Pre-render standard pages
  for (const page of pages) {
    const pageDir = path.join(DIST_DIR, page.route);
    fs.mkdirSync(pageDir, { recursive: true });

    const canonicalUrl = `https://matchbybirth.com/${page.route}`;
    const safeTitle = escapeXml(page.title);
    const safeDescription = escapeXml(page.description);
    let pageHtml = template
      .replace(/<title(?:\s[^>]*)?>[^<]*<\/title>/g, `<title data-react-helmet="true">${safeTitle}</title>`)
      .replace(
        /<meta[^>]*name="description"[^>]*\/?>/g,
        `<meta name="description" content="${safeDescription}" data-react-helmet="true" />\n\t\t<link rel="canonical" href="${canonicalUrl}" data-react-helmet="true" />`,
      )
      .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/g, `<meta property="og:title" content="${safeTitle}">`)
      .replace(/<meta property="og:description" content="[^"]*"\s*\/?>/g, `<meta property="og:description" content="${safeDescription}">`)
      .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/g, `<meta property="og:url" content="${canonicalUrl}">`)
      .replace(/<meta name="twitter:title" content="[^"]*"\s*\/?>/g, `<meta name="twitter:title" content="${safeTitle}">`)
      .replace(/<meta name="twitter:description" content="[^"]*"\s*\/?>/g, `<meta name="twitter:description" content="${safeDescription}">`)
      .replace(/<div id="root">[\s\S]*?<\/div>/g, `<div id="root">${page.content}</div>`);

    if (page.jsonLd) {
      const jsonLdScript = `\n\t\t<script type="application/ld+json" data-react-helmet="true">${JSON.stringify(page.jsonLd)}</script>`;
      pageHtml = pageHtml.replace(/(<script type="module"[^>]*><\/script>)/, `${jsonLdScript}\n\t\t$1`);
    }

    if (page.is404) {
      // Insert noindex robots meta right after the charset meta
      pageHtml = pageHtml.replace(
        /<meta charset="UTF-8" \/>/,
        '<meta charset="UTF-8" />\n\t\t<meta name="robots" content="noindex, nofollow" />'
      );
      // Remove any duplicate canonical that pointed to homepage, keep only the /404 one
      pageHtml = pageHtml.replace(
        /<link rel="canonical" href="https:\/\/matchbybirth\.com\/" data-react-helmet="true" \/>/g,
        ''
      );
    }

    fs.writeFileSync(path.join(pageDir, 'index.html'), pageHtml, 'utf8');
    console.log(`[SSG] Route /${page.route} pre-rendered.`);
  }

  const blogFiles = prerenderBlogHtml({ outputRoot: DIST_DIR, templatePath: TEMPLATE_PATH });
  console.log(`[SSG] Blog HTML pre-rendered with ${blogFiles.length} files.`);

  // The 144 programmatic zodiac pairing pages were retired (templated, low
  // value). Their URLs 301 to /blog/zodiac-sign-compatibility-ranked via
  // vercel.json; see apps/web/src/data/posts/retired-posts.js.

  console.log('[SSG] All pages successfully pre-rendered!');
}

function main() {
  console.log('[SSG] Starting static site generation (SSG) pipeline...');
  preRenderPages();
  generateRssFeed();
}

main();
