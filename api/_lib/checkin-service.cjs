'use strict';

const { normalizeReportFocus } = require('../../shared/report-evidence.cjs');
const { getNextEditionOffers } = require('./edition-ladder.cjs');
const { createSignedToken, verifySignedToken } = require('./retention-tokens.cjs');

class CheckinError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'CheckinError';
    this.statusCode = statusCode;
  }
}

const MAX_SEND_ATTEMPTS = 3;

// Short, free follow-ups shown after a one-tap answer. Plain behavior advice,
// no outcome claims, same tone rules as the paid report.
const CHECKIN_ANSWERS = {
  helped: {
    label: 'It helped',
    title: 'Keep the part that worked',
    body: [
      'Name the one behavior from this week that made things clearer. Be specific: a check-in, a direct question, a plan that actually happened.',
      'Repeat it on purpose this week, and tell the other person you noticed it. Saying it out loud turns a good week into a habit you both recognize.',
      'Then pick one small thing the plan did not cover yet and try it once.',
    ],
  },
  mixed: {
    label: 'Mixed results',
    title: 'Keep one thing, drop one thing',
    body: [
      'Mixed is useful information. Write down one moment that went better than usual and one that went the same way it always does.',
      'Keep the action behind the better moment. For the other one, ask a single question before reacting next time: "What did you mean by that?"',
      'Give it one more week before deciding what the pattern says.',
    ],
  },
  harder: {
    label: 'It got harder',
    title: 'Slow it down',
    body: [
      'A harder week often means something real got named. That can feel worse before it gets clearer.',
      'Pick one issue, not all of them. Agree on a time to talk about only that, keep it under ten minutes, and stop if either of you gets too heated to listen.',
      'If the hard part is about safety or feels bigger than a conversation can hold, talk with someone you trust or a qualified professional.',
    ],
  },
};

function normalizeAnswer(value) {
  const answer = String(value || '').trim();
  return Object.hasOwn(CHECKIN_ANSWERS, answer) ? answer : null;
}

function buildAnswerUrls(checkinId, appUrl, tokenSecret) {
  const token = createSignedToken('checkin', checkinId, tokenSecret);
  return Object.fromEntries(Object.keys(CHECKIN_ANSWERS).map((answer) => {
    const url = new URL('/api/checkin-answer', appUrl);
    url.searchParams.set('t', token);
    url.searchParams.set('a', answer);
    return [answer, url.toString()];
  }));
}

function pairNames(resultPayload) {
  const names = (resultPayload?.people || []).map((person) => person?.name).filter(Boolean);
  return names.length >= 2 ? `${names[0]} & ${names[1]}` : 'your pair';
}

async function sendDueCheckins(dependencies) {
  const {
    store,
    appUrl,
    tokenSecret,
    sendCheckinEmail,
    now = () => new Date(),
    limit = 25,
  } = dependencies;
  if (!appUrl || !tokenSecret) throw new Error('Check-ins are not configured.');

  const due = await store.listDueCheckins(now().toISOString(), limit);
  const summary = { sent: 0, skipped: 0, failed: 0 };

  for (const checkin of due || []) {
    if (checkin.purchase?.status && checkin.purchase.status !== 'delivered') {
      await store.updateCheckin(checkin.id, { status: 'skipped', last_error: `purchase ${checkin.purchase.status}` });
      summary.skipped += 1;
      continue;
    }
    const attempts = Number(checkin.attempts || 0) + 1;
    try {
      const purchase = await store.findPurchaseWithResult(checkin.purchase_id);
      const response = await sendCheckinEmail({
        to: checkin.email,
        names: pairNames(purchase?.result?.result_payload),
        focus: normalizeReportFocus(checkin.report_focus),
        answerUrls: buildAnswerUrls(checkin.id, appUrl, tokenSecret),
        idempotencyKey: `report-checkin/${checkin.id}`,
      });
      await store.updateCheckin(checkin.id, {
        status: 'sent',
        attempts,
        sent_at: now().toISOString(),
        provider_email_id: response?.id || null,
        last_error: null,
      });
      summary.sent += 1;
    } catch (error) {
      await store.updateCheckin(checkin.id, {
        status: attempts >= MAX_SEND_ATTEMPTS ? 'failed' : 'scheduled',
        attempts,
        last_error: String(error.message || 'Check-in email failed.').slice(0, 200),
      });
      summary.failed += 1;
    }
  }

  return summary;
}

async function loadCheckin(token, dependencies) {
  const checkinId = verifySignedToken('checkin', token, dependencies.tokenSecret);
  if (!checkinId) throw new CheckinError('Invalid check-in link.', 403);
  const checkin = await dependencies.store.findCheckinById(checkinId);
  if (!checkin) throw new CheckinError('Check-in not found.', 404);
  return checkin;
}

// Latest tap wins, so someone can change their answer from the page.
async function recordCheckinAnswer(input, dependencies) {
  const answer = normalizeAnswer(input?.answer);
  if (!answer) throw new CheckinError('Unknown answer.');
  const checkin = await loadCheckin(input?.token, dependencies);
  const now = dependencies.now || (() => new Date());
  await dependencies.store.updateCheckin(checkin.id, {
    answer,
    answered_at: now().toISOString(),
  });
  return { checkinId: checkin.id, answer };
}

async function getCheckinFollowUp(input, dependencies) {
  const checkin = await loadCheckin(input?.token, dependencies);
  const answer = normalizeAnswer(input?.answer) || normalizeAnswer(checkin.answer);
  const purchase = await dependencies.store.findPurchaseWithResult(checkin.purchase_id);
  const focus = normalizeReportFocus(
    purchase?.result?.result_payload?.reportContext?.focus || checkin.report_focus,
  );
  const delivered = purchase?.status === 'delivered';
  return {
    answer,
    followUp: answer ? CHECKIN_ANSWERS[answer] : null,
    answers: Object.entries(CHECKIN_ANSWERS).map(([value, item]) => ({ value, label: item.label })),
    names: pairNames(purchase?.result?.result_payload),
    focus,
    resultId: delivered ? purchase.result_id : null,
    email: delivered ? purchase.email : null,
    offers: delivered
      ? getNextEditionOffers(focus, {
        purchaseId: purchase.id,
        tokenSecret: dependencies.tokenSecret,
        pricing: dependencies.ladderPricing,
      })
      : [],
  };
}

module.exports = {
  CHECKIN_ANSWERS,
  CheckinError,
  MAX_SEND_ATTEMPTS,
  buildAnswerUrls,
  getCheckinFollowUp,
  normalizeAnswer,
  recordCheckinAnswer,
  sendDueCheckins,
};
