import React from 'react';
import { Helmet } from 'react-helmet';
import BackButton from '@/components/BackButton.jsx';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { HelpCircle } from 'lucide-react';

const FAQS = [
  {
    q: 'Do I need an exact birth time?',
    a: 'No. Match by Birth is designed to give you compatibility insights using calendar birth dates alone. If you do have your exact birth time and place, you can toggle "Exact Mode" on the calculator to get a highly precise placement of your Sun sign.',
  },
  {
    q: 'What is a birthday twin?',
    a: 'A birthday twin is someone who shares your birthday - the same month and day - whether or not you were born in the same year. Some people use the term only for an exact date match. Our guide to birthday twin meaning explains how rare it is, what birthday twins tend to share, and whether sharing a birthday says anything about compatibility.',
    link: { href: '/blog/same-birthday-compatibility-birthday-twins', label: 'Read the birthday twin guide' },
  },
  {
    q: 'Is Match by Birth free?',
    a: 'Yes. The compatibility calculator, group mode, birthday twin guide, and the zodiac and life path tools are free and need no account. The only paid item is the optional 9.99 USD PDF report, which goes deeper into one match.',
  },
  {
    q: 'Are birth dates stored?',
    a: 'No. We respect your privacy. Birth dates are processed transiently in server memory to calculate your compatibility scores and astrological signs, and are immediately discarded. They are never saved to our database or included in sharing links.',
  },
  {
    q: 'How are compatibility scores calculated?',
    a: 'We determine the precise degree of planetary placements on your birth date. Then, we analyze element interactions (Fire, Earth, Air, Water) and aspect patterns to generate compatibility scores across five key areas: Overall Harmony, Emotional Support, Communication Flow, Chemistry, and Conflict Risk.',
  },
  {
    q: 'How accurate is zodiac compatibility?',
    a: 'Sun sign compatibility is a starting point, not a verdict. It describes elemental tendencies - Fire with Air, Earth with Water - and the aspects between two charts. Treat a score as a prompt for conversation and reflection rather than a prediction about whether a relationship will work.',
  },
  {
    q: 'What is the difference between Sun sign and Moon sign compatibility?',
    a: 'Your Sun sign describes core identity and how you show up in the world. Your Moon sign describes emotional needs and how you seek comfort. Two people can have an easy Sun sign match and still clash emotionally, which is why our Moon sign compatibility tool looks at the Moon separately.',
  },
  {
    q: 'What is life path compatibility?',
    a: 'Life path compatibility is a numerology reading based on the digits of your birth date. It compares two life path numbers for shared strengths and friction points. It is a different lens from astrology, and our free life path compatibility calculator shows both side by side.',
  },
  {
    q: 'Can I compare a group of people?',
    a: 'Yes. Group Mode allows you to compare 3 to 7 people at the same time. The calculator ranks every unique pair within the group, shows the strongest cosmic relationships, and computes an overall Group Vibe Score. It is useful for families, friend groups, and work teams.',
  },
  {
    q: 'Can I check compatibility with a crush or a coworker?',
    a: 'Yes. Use the crush compatibility page for a quick read on a romantic interest, or team compatibility when you want to see how a small group works together. Both use the same birth-date-only input as the main calculator.',
  },
  {
    q: 'How do I share my results with someone?',
    a: 'Every result has a share link that opens the same reading for the person you send it to. The link contains only the result, never your email address, and you can ask us to delete a shared result at any time.',
  },
  {
    q: 'What is the detailed PDF report?',
    a: 'For a one-time purchase of 9.99 USD, you get a comprehensive 9-section PDF report detailing your match. It covers communication patterns, physical chemistry, emotional alignment, conflict resolution styles, and practical relationship guidance. The report is delivered securely to your email.',
  },
  {
    q: 'Is payment secure?',
    a: 'Yes. All payments are processed securely by Stripe, a world-class payment provider. Match by Birth does not store, see, or process your credit card numbers on our servers.',
  },
  {
    q: 'What is your refund policy?',
    a: 'If a report does not arrive or arrives broken, email us and we will resend it or refund it. The refund policy page lists the full terms, including the window for requesting a refund on a delivered report.',
  },
  {
    q: 'How does the weekly forecast subscription work?',
    a: 'If you opt in, we will send you a weekly astrological compatibility guide containing relationship tips, forecasts, and guide articles. It is completely free, and you can unsubscribe at any time with a single click using the link at the bottom of any email.',
  },
];

function FAQPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  return (
    <>
      <Helmet>
        <title>Frequently Asked Questions | Match by Birth</title>
        <meta name="description" content="Answers about birthday twins, how zodiac and life path compatibility scores work, birth time, privacy, the PDF report, and refunds." />
        <link rel="canonical" href="https://matchbybirth.com/faq" />
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>

      <main className="py-16 md:py-24 bg-background min-h-screen relative overflow-hidden">
        <div className="pointer-events-none absolute top-0 right-1/4 h-[300px] w-[300px] rounded-full opacity-[0.07] blur-3xl bg-primary" />

        <div className="content-container max-w-3xl relative z-10">
          <BackButton fallbackTo="/" label="Back to Calculator" />

          <header className="text-center mb-12">
            <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
              <HelpCircle className="h-6 w-6" />
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight mb-4">Frequently Asked Questions</h1>
            <p className="text-lg text-muted-foreground">Everything you need to know about Match by Birth.</p>
          </header>

          <div className="bg-card border border-border rounded-3xl p-6 md:p-8 shadow-sm shadow-elevated">
            <Accordion type="single" collapsible className="w-full space-y-3">
              {FAQS.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="rounded-xl border border-border bg-card px-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <AccordionTrigger className="py-4 text-left font-semibold text-foreground hover:no-underline hover:text-primary transition-colors">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 leading-relaxed text-muted-foreground text-sm md:text-base">
                    {faq.a}
                    {faq.link ? (
                      <>
                        {' '}
                        <a href={faq.link.href} className="font-medium text-primary underline underline-offset-2">
                          {faq.link.label}
                        </a>
                      </>
                    ) : null}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </main>
    </>
  );
}

export default FAQPage;
