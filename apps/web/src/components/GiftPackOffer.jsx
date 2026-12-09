import React, { useState } from 'react';
import { Gift, Users } from 'lucide-react';
import { toast } from 'sonner';
import { trackEvent } from '@/lib/analytics.js';
import { getFunnelAttribution } from '@/lib/funnel-attribution.js';

const ERROR_MESSAGES = {
  invalid_email: 'Enter a valid email address.',
  checkout_unavailable: 'Checkout is not available right now. Try again in a minute.',
};

function GiftPackOffer({ content }) {
  const { single, pack } = content;
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');

  const startPackCheckout = async (event) => {
    event.preventDefault();
    setStatus('loading');
    const properties = {
      price: 2499,
      currency: 'usd',
      discount_applied: false,
      ...getFunnelAttribution(),
      cta_variant: 'gift_pack',
    };
    trackEvent('checkout_started', properties);
    try {
      const response = await fetch('/api/create-gift-pack-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.url) {
        throw new Error(ERROR_MESSAGES[data.error] || 'Unable to start checkout.');
      }
      trackEvent('checkout_redirected', properties);
      window.location.assign(data.url);
    } catch (error) {
      setStatus('error');
      toast.error(error.message || 'Unable to start checkout.');
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <article className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground"><Gift className="h-4 w-4 text-primary" />{single.title}</h3>
        <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">{single.price}</p>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{single.body}</p>
        <a href="#calculator" className="btn-secondary mt-5 inline-flex h-12 items-center justify-center rounded-xl px-5 text-sm font-semibold">
          {single.button}
        </a>
      </article>

      <article id="gift-pack" className="flex flex-col rounded-2xl border border-primary/40 bg-card p-6 shadow-sm">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground"><Users className="h-4 w-4 text-primary" />{pack.title}</h3>
        <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">{pack.price}</p>
        <p className="mt-1 text-sm font-medium text-primary">{pack.compare}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{pack.body}</p>
        <form onSubmit={startPackCheckout} className="mt-5 space-y-3">
          <label htmlFor="gift-pack-email" className="block text-sm font-semibold text-foreground">Your email (codes are sent here)</label>
          <input
            id="gift-pack-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
            className="input h-12 w-full border-border bg-card text-foreground placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            className="btn-primary h-12 w-full cursor-pointer rounded-xl font-semibold"
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Opening secure checkout...' : pack.button}
          </button>
        </form>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">{pack.fine} Payment is handled by Stripe.</p>
      </article>
    </div>
  );
}

export default GiftPackOffer;
