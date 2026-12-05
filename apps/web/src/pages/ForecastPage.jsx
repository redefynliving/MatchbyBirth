import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Loader2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

// Members' monthly "what's coming for you two" page, linked from the email.
export default function ForecastPage() {
  const { token } = useParams();
  const [state, setState] = useState({ status: 'loading', forecast: null, error: '' });

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/forecast?token=${encodeURIComponent(token || '')}`)
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'This forecast is not available.');
        if (!cancelled) setState({ status: 'ready', forecast: data.forecast, error: '' });
      })
      .catch((error) => {
        if (!cancelled) setState({ status: 'error', forecast: null, error: error.message });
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
          <h1 className="text-2xl font-semibold mb-3">Forecast unavailable</h1>
          <p className="text-muted-foreground mb-6">{state.error}</p>
          <Link to="/" className="btn-primary inline-flex px-6 py-3 rounded-xl">Return Home</Link>
        </div>
      </main>
    );
  }

  const { forecast } = state;
  return (
    <>
      <Helmet>
        <title>{`${forecast.monthLabel} forecast | Match by Birth`}</title>
        <meta name="robots" content="noindex,nofollow,noarchive" />
        <meta name="referrer" content="no-referrer" />
      </Helmet>
      <main className="min-h-screen bg-background px-4 py-10 md:py-16">
        <article className="mx-auto max-w-3xl rounded-lg border border-border bg-card p-6 shadow-sm md:p-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">{forecast.monthLabel} forecast</p>
          <h1 className="mt-3 text-3xl font-semibold text-foreground md:text-4xl">{forecast.title}</h1>
          <p className="mt-2 text-lg font-semibold text-primary">{forecast.headline}</p>
          <p className="mt-6 text-base leading-7 text-foreground/85">{forecast.overview}</p>
          <div className="mt-8 divide-y divide-border border-y border-border">
            {forecast.moments.map((moment) => (
              <section key={moment.key} className="py-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{moment.when}</p>
                <h2 className="mt-1 text-lg font-semibold text-foreground">{moment.title}</h2>
                <p className="mt-2 text-base leading-7 text-foreground/85">{moment.body}</p>
              </section>
            ))}
          </div>
          <p className="mt-6 text-base leading-7 text-foreground"><strong>Try this month:</strong> {forecast.tryThis}</p>
          <p className="mt-2 text-sm text-muted-foreground">{forecast.closing}</p>
          <p className="mt-8 text-xs text-muted-foreground">For entertainment and reflection only. This is not professional relationship advice.</p>
        </article>
      </main>
    </>
  );
}
