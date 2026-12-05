import React, { useState } from 'react';
import { ArrowRight, CalendarHeart, Copy, Image as ImageIcon, Send } from 'lucide-react';
import { toast } from 'sonner';
import { trackEvent } from '@/lib/analytics.js';
import { startMembershipCheckout, startReportCheckout } from '@/lib/report-checkout.js';
import { shareStoryCard } from '@/lib/story-card.js';

const toolbarButton = 'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card font-medium text-sm';

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  return false;
}

export function ReportShareActions({ links, names = [] }) {
  const [sharingCard, setSharingCard] = useState(false);
  if (!links) return null;

  const shareCard = async () => {
    setSharingCard(true);
    try {
      const outcome = await shareStoryCard(links.storyCardUrl);
      if (outcome !== 'cancelled') trackEvent('story_card_shared', { source: 'paid_report', placement: outcome });
      if (outcome === 'downloaded') toast.success('Story image saved. It is sized 1080x1920 for stories.');
    } catch (error) {
      toast.error(error.message || 'The story image could not be created.');
    } finally {
      setSharingCard(false);
    }
  };

  const sendToPartner = async () => {
    const other = names[1] || 'them';
    const text = `I got our Match by Birth report. Here is a free look at your side, ${other}:`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Match by Birth', text, url: links.partnerUrl });
      } else if (await copyText(links.partnerUrl)) {
        toast.success('Partner link copied. It shows a short preview, not your full report.');
      }
      trackEvent('partner_link_shared', { source: 'paid_report' });
    } catch (error) {
      if (error?.name !== 'AbortError') toast.error('The partner link could not be shared.');
    }
  };

  const copyPrivateLink = async () => {
    try {
      if (await copyText(links.reportUrl)) toast.success('Private link copied. Bookmark it to come back any time.');
    } catch {
      toast.error('Copy failed. Bookmark this page instead.');
    }
  };

  return (
    <>
      <button type="button" onClick={shareCard} disabled={sharingCard} className={toolbarButton}>
        <ImageIcon className="w-4 h-4" />
        {sharingCard ? 'Creating image...' : 'Share story card'}
      </button>
      <button type="button" onClick={sendToPartner} className={toolbarButton}>
        <Send className="w-4 h-4" />
        Send it to your partner
      </button>
      <button type="button" onClick={copyPrivateLink} className={toolbarButton} aria-label="Copy your private report link">
        <Copy className="w-4 h-4" />
        Copy private link
      </button>
    </>
  );
}

// The edition ladder plus the monthly membership. Used on the private report
// page and on the day-7 check-in page.
export function NextStepOffers({
  offers = [],
  membership = null,
  resultId,
  email: initialEmail = '',
  source = 'paid_report',
}) {
  const [email, setEmail] = useState(initialEmail || '');
  const [pending, setPending] = useState('');
  if (!resultId || (offers.length === 0 && !membership?.available)) return null;

  const buyEdition = async (offer) => {
    setPending(offer.focus);
    trackEvent('ladder_offer_clicked', { source, cta_label: offer.focus, price: offer.amountCents, discount_applied: offer.discounted });
    try {
      const data = await startReportCheckout({
        resultId,
        email,
        reportFocus: offer.focus,
        ladder: offer.ladderToken,
      });
      window.location.assign(data.url);
    } catch (error) {
      toast.error(error.message || 'Unable to start checkout.');
      setPending('');
    }
  };

  const joinMembership = async () => {
    setPending('membership');
    trackEvent('membership_offer_clicked', { source });
    try {
      const data = await startMembershipCheckout({ resultId, email });
      window.location.assign(data.url);
    } catch (error) {
      toast.error(error.message || 'Unable to start checkout.');
      setPending('');
    }
  };

  return (
    <section className="mt-8 rounded-lg border border-border bg-card p-6 md:p-8 print:hidden" aria-labelledby="next-step-heading">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">Keep going</p>
      <h2 id="next-step-heading" className="mt-2 text-2xl font-semibold text-foreground">The next report answers what this one leaves open</h2>
      <div className="mt-4 max-w-sm">
        <label htmlFor="next-step-email" className="mb-1 block text-xs font-semibold text-foreground">Email for delivery</label>
        <input
          id="next-step-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          className="input h-11 w-full border-border bg-background text-foreground"
          required
        />
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {offers.map((offer) => (
          <div key={offer.focus} className="flex flex-col rounded-lg border border-border p-5">
            <h3 className="text-base font-semibold text-foreground">{offer.label}</h3>
            <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{offer.pitch}</p>
            <p className="mt-3 text-sm font-semibold text-foreground">
              {offer.discounted && (
                <span className="mr-2 text-muted-foreground line-through">{offer.regularPriceLabel}</span>
              )}
              {offer.priceLabel} one-time
            </p>
            <button
              type="button"
              disabled={Boolean(pending) || !email}
              onClick={() => buyEdition(offer)}
              className="btn-primary mt-3 inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold"
            >
              {pending === offer.focus ? 'Opening checkout...' : `Get the ${offer.label}`}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ))}
        {membership?.available && (
          <div className="flex flex-col rounded-lg border border-primary/30 bg-secondary/40 p-5">
            <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <CalendarHeart className="h-4 w-4 text-primary" />
              Monthly forecast for you two
            </h3>
            <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
              Save this pair and get a short "what's coming for you two" email each month: one focus area, the month's New and Full Moon as reminders, and one thing to try. Recurring billing, cancel anytime.
            </p>
            <p className="mt-3 text-sm font-semibold text-foreground">{membership.priceLabel}</p>
            <button
              type="button"
              disabled={Boolean(pending) || !email}
              onClick={joinMembership}
              className="mt-3 inline-flex h-11 border border-primary bg-card text-primary hover:bg-primary/10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold"
            >
              {pending === 'membership' ? 'Opening checkout...' : 'Start the monthly forecast'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
