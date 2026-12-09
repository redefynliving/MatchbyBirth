import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Check, Copy, Loader2, Mail } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

export default function GiftPackSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [state, setState] = useState({ status: 'checking', codes: [], email: '' });
  const [copied, setCopied] = useState('');

  useEffect(() => {
    if (!sessionId) {
      setState({ status: 'error', codes: [], email: '' });
      return undefined;
    }
    let cancelled = false;
    let attempts = 0;
    let timer;

    async function checkStatus() {
      attempts += 1;
      try {
        const response = await fetch(`/api/gift-pack-status?sessionId=${encodeURIComponent(sessionId)}`);
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'Unable to check your gift pack.');
        if (cancelled) return;
        if (data.status === 'paid' && data.codes?.length) {
          setState({ status: 'ready', codes: data.codes, email: data.email || '' });
          return;
        }
        if (attempts < 30) {
          timer = window.setTimeout(checkStatus, 2000);
        } else {
          setState({ status: 'email', codes: [], email: data.email || '' });
        }
      } catch {
        if (cancelled) return;
        if (attempts < 10) {
          timer = window.setTimeout(checkStatus, 2000);
        } else {
          setState({ status: 'email', codes: [], email: '' });
        }
      }
    }

    checkStatus();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [sessionId]);

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
    } catch {
      setCopied('');
    }
  };

  return (
    <>
      <Helmet>
        <title>Your Gift Pack | Match by Birth</title>
        <meta name="robots" content="noindex,nofollow,noarchive" />
      </Helmet>
      <main className="flex min-h-[70vh] items-center justify-center bg-background p-6">
        <div className="w-full max-w-xl rounded-3xl border border-border bg-card p-8 text-center shadow-lg md:p-12">
          {state.status === 'ready' ? (
            <>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Payment received</p>
              <h1 className="mb-4 text-3xl font-semibold">Your 3 gift codes</h1>
              <p className="mb-6 text-muted-foreground">
                Send one code to each person. Each code works once, for one full report.
                {state.email ? ` A copy is in your email (${state.email}).` : ''}
              </p>
              <ul className="space-y-3 text-left">
                {state.codes.map(({ code, redeemed }) => (
                  <li key={code} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-background px-4 py-3">
                    <span className="font-mono text-lg font-semibold tracking-widest text-foreground">{code}</span>
                    {redeemed ? (
                      <span className="text-xs font-semibold text-muted-foreground">Used</span>
                    ) : (
                      <button type="button" onClick={() => copyCode(code)} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                        {copied === code ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied === code ? 'Copied' : 'Copy'}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-6 rounded-2xl border border-primary/20 bg-secondary/40 p-4 text-left text-sm leading-6 text-foreground">
                <p className="font-semibold">How they use a code</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
                  <li>Go to matchbybirth.com and enter two names and birth dates.</li>
                  <li>On the free result, open the full report.</li>
                  <li>Tap "I have a gift code", enter the code and their email. No card needed.</li>
                </ol>
              </div>
            </>
          ) : (
            <>
              <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                {state.status === 'checking'
                  ? <Loader2 className="h-6 w-6 animate-spin" />
                  : <Mail className="h-6 w-6" />}
              </div>
              <h1 className="mb-4 text-3xl font-semibold">
                {state.status === 'checking' ? 'Confirming your payment' : 'Your codes are on the way'}
              </h1>
              <p className="text-muted-foreground">
                {state.status === 'error'
                  ? 'The checkout session is missing. If you paid, your codes are in your email.'
                  : state.status === 'checking'
                    ? 'This takes a few seconds.'
                    : 'Your gift codes will arrive by email. If they do not, contact support@matchbybirth.com.'}
              </p>
            </>
          )}
          <Link to="/" className="mt-8 inline-flex rounded-xl bg-secondary px-6 py-3 font-semibold text-secondary-foreground">
            Back to Home
          </Link>
        </div>
      </main>
    </>
  );
}
