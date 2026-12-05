import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { ArrowRight, Loader2, LockKeyhole } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { trackEvent } from '@/lib/analytics.js';
import { startReportCheckout } from '@/lib/report-checkout.js';

// "Send it to your partner": a free look at each person's side, with a CTA
// to buy their own copy. No report body text or birth details are shown.
export default function PartnerPage() {
  const { token } = useParams();
  const [state, setState] = useState({ status: 'loading', teaser: null, error: '' });
  const [activeSide, setActiveSide] = useState(1);
  const [email, setEmail] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/partner?token=${encodeURIComponent(token || '')}`)
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'This link is not available.');
        if (!cancelled) {
          setState({ status: 'ready', teaser: data.teaser, error: '' });
          trackEvent('partner_teaser_viewed', { source: 'partner_link', score: data.teaser.score });
        }
      })
      .catch((error) => {
        if (!cancelled) setState({ status: 'error', teaser: null, error: error.message });
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  if (state.status === 'loading') {
    return (
      <main className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-7 h-7 text-primary animate-spin" />
      </main>
    );
  }

  if (state.status === 'error') {
    return (
      <main className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold mb-3">This link is not available</h1>
          <p className="text-muted-foreground mb-6">{state.error}</p>
          <Link to="/#calculator" className="btn-primary inline-flex px-6 py-3 rounded-xl">Run your own comparison</Link>
        </div>
      </main>
    );
  }

  const { teaser } = state;
  const side = teaser.sides[activeSide] || teaser.sides[0];

  const buyOwnCopy = async (event) => {
    event.preventDefault();
    setPending(true);
    trackEvent('checkout_started', { source: 'partner_link', price: 999, currency: 'usd', discount_applied: false });
    try {
      const data = await startReportCheckout({ resultId: teaser.resultId, email, reportFocus: teaser.focus });
      window.location.assign(data.url);
    } catch (error) {
      toast.error(error.message || 'Unable to start checkout.');
      setPending(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{`${teaser.names.join(' & ')} | Match by Birth`}</title>
        <meta name="robots" content="noindex,nofollow,noarchive" />
        <meta name="referrer" content="no-referrer" />
      </Helmet>
      <main className="min-h-screen bg-background px-4 py-10 md:py-16">
        <div className="mx-auto max-w-2xl">
          <article className="rounded-lg border border-border bg-card p-6 text-center shadow-sm md:p-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Someone shared their report with you</p>
            <h1 className="mt-3 text-3xl font-semibold text-foreground md:text-4xl">{teaser.names.join(' & ')}</h1>
            {teaser.headline && <p className="mt-2 text-lg font-semibold text-primary">{teaser.headline}</p>}
            <p className="mt-6 text-6xl font-semibold text-primary">{teaser.score}</p>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Overall fit</p>
            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted-foreground">
              Strongest area: {teaser.strongestLabel}. Area to talk about: {teaser.watchLabel}.
            </p>
          </article>

          <section className="mt-6 rounded-lg border border-border bg-card p-6 md:p-8" aria-labelledby="side-heading">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="side-heading" className="text-xl font-semibold text-foreground">Your side, free</h2>
              <div className="flex gap-2" role="group" aria-label="Which one is you?">
                {teaser.sides.map((item, index) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setActiveSide(index)}
                    aria-pressed={activeSide === index}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${activeSide === index ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-foreground'}`}
                  >
                    I'm {item.name}
                  </button>
                ))}
              </div>
            </div>
            <dl className="mt-5 divide-y divide-border">
              <div className="py-3">
                <dt className="text-xs text-muted-foreground">Signs</dt>
                <dd className="text-sm font-medium text-foreground">
                  {side.sunSign} Sun · {side.moonSign} Moon{side.moonApproximate ? ' (approximate without a birth time)' : ''}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-muted-foreground">What you tend to need</dt>
                <dd className="text-sm font-medium text-foreground">{side.needs}</dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-muted-foreground">What you bring</dt>
                <dd className="text-sm font-medium text-foreground">{side.bringsToThis}</dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-muted-foreground">What to watch in yourself</dt>
                <dd className="text-sm font-medium text-foreground">{side.watchFor}</dd>
              </div>
              {side.lifePath && (
                <div className="py-3">
                  <dt className="text-xs text-muted-foreground">Life Path</dt>
                  <dd className="text-sm font-medium text-foreground">Life Path {side.lifePath.number}: {side.lifePath.theme}</dd>
                </div>
              )}
            </dl>
          </section>

          <section className="mt-6 rounded-lg border border-primary/30 bg-secondary/40 p-6 md:p-8" aria-labelledby="locked-heading">
            <div className="flex items-center gap-2">
              <LockKeyhole className="h-4 w-4 text-primary" />
              <h2 id="locked-heading" className="text-xl font-semibold text-foreground">In the full {teaser.focusLabel}</h2>
            </div>
            <ol className="mt-4 grid gap-2 text-sm text-foreground md:grid-cols-2">
              {teaser.lockedSections.map((title, index) => (
                <li key={title} className="rounded-lg border border-border bg-card px-3 py-2">
                  <span className="mr-2 text-xs font-semibold text-primary">{String(index + 1).padStart(2, '0')}</span>
                  {title}
                </li>
              ))}
            </ol>
            <form onSubmit={buyOwnCopy} className="mt-6 flex flex-col gap-3 sm:flex-row">
              <label htmlFor="partner-email" className="sr-only">Email address</label>
              <input
                id="partner-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="input h-12 flex-1 border-border bg-card text-foreground"
              />
              <button type="submit" disabled={pending} className="btn-primary inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 font-semibold">
                {pending ? 'Opening checkout...' : 'Get your own copy for $9.99'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            <p className="mt-3 text-xs text-muted-foreground">
              Your copy is a new private report for this pair, emailed to you. Or <Link to="/#calculator" className="font-semibold text-primary hover:underline">run your own free comparison</Link>.
            </p>
          </section>
          <p className="mt-6 text-center text-xs text-muted-foreground">For entertainment and reflection only. This is not professional relationship advice.</p>
        </div>
      </main>
    </>
  );
}
