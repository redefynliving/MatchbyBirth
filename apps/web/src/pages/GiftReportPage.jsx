import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { Gift, Mail, PenLine, Clock3 } from 'lucide-react';
import CalculatorWithPreview from '@/components/CalculatorWithPreview.jsx';
import GiftPackOffer from '@/components/GiftPackOffer.jsx';
import { setFunnelAttribution } from '@/lib/funnel-attribution.js';
import { GIFT_CONTENT } from '@/data/giftPageContent.js';

const pageUrl = `https://matchbybirth.com${GIFT_CONTENT.path}`;

function GiftReportPage() {
  const [mode, setMode] = useState('pair');

  useEffect(() => {
    setFunnelAttribution({
      source: 'gift_page',
      placement: 'gift_landing',
      label: 'gift_report',
      text: 'Gift their report',
      variant: 'gift',
    });
  }, []);

  return (
    <>
      <Helmet>
        <title>{GIFT_CONTENT.seoTitle}</title>
        <meta name="description" content={GIFT_CONTENT.seoDescription} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={GIFT_CONTENT.seoTitle} />
        <meta property="og:description" content={GIFT_CONTENT.seoDescription} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content="https://matchbybirth.com/og-image.png" />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: GIFT_CONTENT.faq.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: { '@type': 'Answer', text: item.answer },
            })),
          })}
        </script>
      </Helmet>

      <main className="flex-1 bg-background">
        <section className="border-b border-border/60 bg-[linear-gradient(180deg,#fff_0%,#fbf7fd_100%)] py-12 md:py-16">
          <div className="content-container">
            <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.86fr_1.14fr] lg:items-center">
              <div>
                <p className="mb-4 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary">
                  {GIFT_CONTENT.eyebrow}
                </p>
                <h1 className="max-w-xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-6xl">
                  {GIFT_CONTENT.h1}
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
                  {GIFT_CONTENT.intro}
                </p>
                <div className="mt-7 grid gap-3 text-sm text-muted-foreground sm:grid-cols-3 lg:max-w-xl">
                  <a href="#gift-pack" className="flex items-center gap-2 hover:text-foreground"><Gift className="h-4 w-4 text-primary" />$9.99, or 3 for $24.99</a>
                  <span className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" />Sent by email</span>
                  <span className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-primary" />Nothing to ship</span>
                </div>
              </div>

              <CalculatorWithPreview
                mode={mode}
                setMode={setMode}
                source="gift_report"
                title="Start with their two birthdays"
                subtitle="Names and birth dates are enough. Time and place are optional."
                submitLabel="See their free result"
                defaultRelationshipType="love"
                showModeToggle={false}
              />
            </div>
          </div>
        </section>

        <section className="section-spacing border-b border-border/60 bg-background">
          <div className="content-container max-w-5xl">
            <div className="mb-8 text-center">
              <p className="mb-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-primary">Prices</p>
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{GIFT_CONTENT.offers.heading}</h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">{GIFT_CONTENT.offers.intro}</p>
            </div>
            <GiftPackOffer content={GIFT_CONTENT.offers} />
          </div>
        </section>

        <section className="section-spacing bg-background">
          <div className="content-container max-w-5xl">
            <div className="mb-8 text-center">
              <p className="mb-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-primary">How the gift works</p>
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Three steps, about two minutes</h2>
            </div>
            <ol className="grid gap-4 md:grid-cols-3">
              {GIFT_CONTENT.steps.map(([title, body], index) => (
                <li key={title} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{index + 1}</span>
                  <h3 className="mt-4 text-lg font-semibold text-foreground">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section-spacing border-y border-border/60 bg-muted/20">
          <div className="content-container grid max-w-5xl gap-8 md:grid-cols-[0.9fr_1.1fr] md:items-start">
            <div>
              <p className="mb-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-primary">Who it suits</p>
              <h2 className="text-3xl font-semibold tracking-tight">{GIFT_CONTENT.whoHeading}</h2>
            </div>
            <div className="space-y-4">
              {GIFT_CONTENT.who.map(([title, body]) => (
                <article key={title} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <h3 className="flex items-center gap-2 text-base font-semibold text-foreground"><PenLine className="h-4 w-4 text-primary" />{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section-spacing bg-background">
          <div className="content-container max-w-3xl">
            <h2 className="text-3xl font-semibold tracking-tight">What is inside the report</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">{GIFT_CONTENT.insideIntro}</p>
            <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-foreground md:text-base">
              {GIFT_CONTENT.inside.map((item) => <li key={item}>{item}</li>)}
            </ol>
            <p className="mt-5 text-sm text-muted-foreground">
              Want to read one first? Open the <Link to="/sample-report" className="font-semibold text-primary hover:underline">sample report</Link>.
            </p>
          </div>
        </section>

        <section className="section-spacing border-t border-border/60 bg-muted/20">
          <div className="content-container max-w-3xl">
            <h2 className="mb-6 text-center text-3xl font-semibold tracking-tight md:text-4xl">Gift questions</h2>
            <div className="space-y-3">
              {GIFT_CONTENT.faq.map((item) => (
                <article key={item.question} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <h3 className="text-base font-semibold text-foreground">{item.question}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
                </article>
              ))}
            </div>
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Payment and delivery details: <Link to="/report-delivery" className="font-semibold text-primary hover:underline">report delivery</Link> and <Link to="/refund-policy" className="font-semibold text-primary hover:underline">refund policy</Link>.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}

export default GiftReportPage;
