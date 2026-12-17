import React from 'react';
import { Helmet } from 'react-helmet';
import BackButton from '@/components/BackButton.jsx';

function ContactPage() {
  return (
    <>
      <Helmet>
        <title>Contact Us | Match by Birth</title>
        <meta name="description" content="Get in touch with the Match by Birth team for report support, payment help, privacy requests, corrections, press, or partnership inquiries." />
        <link rel="canonical" href="https://matchbybirth.com/contact" />
      </Helmet>

      <main className="py-16 md:py-24 bg-background min-h-screen relative overflow-hidden">
        <div className="pointer-events-none absolute top-0 right-1/4 h-[300px] w-[300px] rounded-full opacity-[0.07] blur-3xl bg-primary" />

        <div className="content-container max-w-2xl relative z-10">
          <BackButton fallbackTo="/" label="Back to Calculator" />

          <header className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight mb-4">Contact Us</h1>
            <p className="text-lg text-muted-foreground">We&apos;d love to hear from you.</p>
          </header>

          <div className="bg-card border border-border rounded-3xl p-8 md:p-10 shadow-sm shadow-elevated space-y-8">
            <div className="text-center bg-muted/40 py-4 px-6 rounded-2xl border border-border/50">
              <span className="text-xs font-semibold text-muted-foreground block mb-1">Email us at</span>
              <a href="mailto:redefynliving@gmail.com" className="text-xl md:text-2xl font-bold text-primary hover:text-primary/95 transition-colors">
                redefynliving@gmail.com
              </a>
              <p className="text-muted-foreground text-sm mt-2">One inbox handles everything below. We typically reply within 1-2 business days.</p>
            </div>

            <section>
              <h2 className="text-base md:text-lg font-semibold text-foreground mb-3">Report delivery and payment help</h2>
              <p className="text-muted-foreground leading-relaxed text-sm md:text-base mb-3">
                If you purchased a compatibility report and something went wrong - a missing or broken report link, a wrong email address at checkout, or a charge you don&apos;t recognize - include:
              </p>
              <ul className="text-muted-foreground space-y-2 leading-relaxed text-sm md:text-base list-disc list-inside">
                <li>The email address used at checkout</li>
                <li>The report link if you have it (check spam first)</li>
                <li>The approximate date of purchase</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed text-sm md:text-base mt-3">
                Payments are processed by Stripe, so we never see your card number - but we can resend report links, fix delivery emails, and review refund requests. See our refund policy and report delivery pages for the details.
              </p>
            </section>

            <section className="border-t border-border pt-6">
              <h2 className="text-base md:text-lg font-semibold text-foreground mb-3">Account, results, and email preferences</h2>
              <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
                Questions about a saved or shared result? Paste the result link into your email so we can find it. Every marketing email includes a one-click unsubscribe link at the bottom; if anything about your subscription looks wrong, forward the email you received and we&apos;ll sort it out.
              </p>
            </section>

            <section className="border-t border-border pt-6">
              <h2 className="text-base md:text-lg font-semibold text-foreground mb-3">Privacy requests</h2>
              <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
                You can ask us to delete a shared result, a purchased report, or your email from our systems at any time. Send the relevant link or address to redefynliving@gmail.com and read the privacy policy for exactly what we store and why.
              </p>
            </section>

            <section className="border-t border-border pt-6">
              <h2 className="text-base md:text-lg font-semibold text-foreground mb-3">Corrections and content feedback</h2>
              <p className="text-muted-foreground leading-relaxed text-sm md:text-base mb-3">
                We publish guides on birthday twins, zodiac compatibility, moon signs, and life path numbers. If something in a guide is wrong, out of date, or explained badly, tell us the page URL and the sentence you mean. We correct errors in the article and note the update date at the top of the page.
              </p>
              <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
                We are not a clinical, legal, or financial service, so we cannot give advice about a specific relationship, a diagnosis, or a legal dispute - but we are glad to point you to the right guide.
              </p>
            </section>

            <section className="border-t border-border pt-6">
              <h2 className="text-base md:text-lg font-semibold text-foreground mb-3">Press, partnerships, and link requests</h2>
              <p className="text-muted-foreground leading-relaxed text-sm md:text-base mb-3">
                Writers, editors, and directory owners are welcome to get in touch. If you are adding Match by Birth to a roundup or resource list, here is what you need:
              </p>
              <ul className="text-muted-foreground space-y-2 leading-relaxed text-sm md:text-base list-disc list-inside">
                <li>Name: Match by Birth</li>
                <li>URL: https://matchbybirth.com/</li>
                <li>One-line description: Match by Birth shows what your birthday says about you and the people you share it with - birthday twin meaning, zodiac compatibility, and free birth chart tools.</li>
                <li>Best link for a birthday twin roundup: https://matchbybirth.com/blog/same-birthday-compatibility-birthday-twins</li>
                <li>Best link for a calculator roundup: https://matchbybirth.com/tools/life-path-compatibility</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed text-sm md:text-base mt-3">
                For interviews or data questions, put &quot;press&quot; in the subject line and we will reply with quotes or figures within two business days.
              </p>
            </section>

            <section className="border-t border-border pt-6">
              <h2 className="text-base md:text-lg font-semibold text-foreground mb-3">Bugs and feedback</h2>
              <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
                Something broken or confusing? Tell us the page URL, what you expected, what happened instead, and your device and browser. Feedback about readings, guides, and features is genuinely welcome - this site improves one email at a time.
              </p>
            </section>

            <section className="border-t border-border pt-6">
              <h2 className="text-base md:text-lg font-semibold text-foreground mb-3">Before you write</h2>
              <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
                Many quick questions - birth time, privacy, how scores are calculated, refunds, and what a birthday twin is - are already answered on the FAQ page. If your question is not there, email us and we will add it.
              </p>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}

export default ContactPage;
