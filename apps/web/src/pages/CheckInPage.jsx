import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Loader2 } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { NextStepOffers } from '@/components/report/ReportRetention.jsx';
import { trackEvent } from '@/lib/analytics.js';

// Landing page for the day-7 check-in email. The email's one-tap links hit
// /api/checkin-answer, which records the answer and redirects here.
export default function CheckInPage() {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const answerParam = searchParams.get('a');
  const [state, setState] = useState({ status: 'loading', data: null, error: '' });

  const load = async (answer) => {
    const query = new URLSearchParams({ t: token || '' });
    if (answer) query.set('a', answer);
    const response = await fetch(`/api/checkin?${query.toString()}`);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'This check-in link is not available.');
    return data;
  };

  useEffect(() => {
    let cancelled = false;
    load(answerParam)
      .then((data) => {
        if (cancelled) return;
        setState({ status: 'ready', data, error: '' });
        if (data.answer) trackEvent('checkin_answered', { source: 'checkin_email', cta_label: data.answer });
      })
      .catch((error) => {
        if (!cancelled) setState({ status: 'error', data: null, error: error.message });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, answerParam]);

  const changeAnswer = async (answer) => {
    try {
      const response = await fetch('/api/checkin-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, answer }),
      });
      if (!response.ok) throw new Error('Unable to save your answer.');
      setState({ status: 'ready', data: await load(answer), error: '' });
      trackEvent('checkin_answered', { source: 'checkin_page', cta_label: answer });
    } catch (error) {
      toast.error(error.message);
    }
  };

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
          <h1 className="text-2xl font-semibold mb-3">Check-in unavailable</h1>
          <p className="text-muted-foreground mb-6">{state.error}</p>
          <Link to="/" className="btn-primary inline-flex px-6 py-3 rounded-xl">Return Home</Link>
        </div>
      </main>
    );
  }

  const { data } = state;
  return (
    <>
      <Helmet>
        <title>Your 7-day check-in | Match by Birth</title>
        <meta name="robots" content="noindex,nofollow,noarchive" />
        <meta name="referrer" content="no-referrer" />
      </Helmet>
      <main className="min-h-screen bg-background px-4 py-10 md:py-16">
        <div className="mx-auto max-w-3xl">
          <article className="rounded-lg border border-border bg-card p-6 shadow-sm md:p-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">7-day check-in · {data.names}</p>
            {data.followUp ? (
              <>
                <h1 className="mt-3 text-3xl font-semibold text-foreground">{data.followUp.title}</h1>
                <p className="mt-1 text-sm text-muted-foreground">You said: {data.followUp.label}. Thanks for telling us.</p>
                <div className="mt-6 space-y-4 text-base leading-7 text-foreground/85">
                  {data.followUp.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </>
            ) : (
              <h1 className="mt-3 text-3xl font-semibold text-foreground">How did the plan go?</h1>
            )}
            <div className="mt-8 border-t border-border pt-5">
              <p className="text-sm font-semibold text-foreground">{data.followUp ? 'Not quite right? Pick another answer.' : 'Pick the answer that fits.'}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {data.answers.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => changeAnswer(item.value)}
                    aria-pressed={data.answer === item.value}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold ${data.answer === item.value ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-foreground hover:border-primary/50'}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-6 text-xs text-muted-foreground">For entertainment and reflection only. This is not professional relationship advice.</p>
          </article>
          <NextStepOffers offers={data.offers} resultId={data.resultId} email={data.email} source="checkin_page" />
        </div>
      </main>
    </>
  );
}
