'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');

const { createSignedToken, verifySignedToken, hashAccessToken } = require('../api/_lib/retention-tokens.cjs');
const { getLadderPricing, getNextEditionOffers } = require('../api/_lib/edition-ladder.cjs');
const { createCheckout } = require('../api/_lib/checkout-service.cjs');
const {
  REPORT_BLUEPRINTS,
  fallbackReport,
  generateStructuredReport,
  isValidHeadline,
  validateReportQuality,
} = require('../api/_lib/report-generator.cjs');
const { createReportAccess, fulfillPurchase, CHECKIN_DELAY_MS } = require('../api/_lib/report-service.cjs');
const {
  buildAnswerUrls,
  getCheckinFollowUp,
  recordCheckinAnswer,
  sendDueCheckins,
} = require('../api/_lib/checkin-service.cjs');
const {
  fallbackForecast,
  generateMonthlyForecast,
  getMonthFocus,
  lunarEventsForMonth,
  validateForecast,
} = require('../api/_lib/forecast-generator.cjs');
const { runMonthlyForecasts } = require('../api/_lib/forecast-service.cjs');
const { buildStoryCardSvg } = require('../api/_lib/share-card.cjs');
const { buildPartnerTeaser } = require('../api/_lib/partner-service.cjs');
const { createReportHandler } = require('../api/_lib/report.js');
const { createRetentionJobsHandler } = require('../api/_lib/run-retention-jobs.js');
const { processStripeEvent } = require('../api/_lib/webhook-service.cjs');
const { renderCheckinEmail, renderReportEmail } = require('../api/_lib/email-service.cjs');

const SECRET = 'test-secret';
const PURCHASE_ID = '11111111-1111-4111-8111-111111111111';

function pairResult(focus = 'crush', extra = {}) {
  return {
    mode: 'pair',
    relationshipType: 'love',
    score: 82,
    reportContext: { focus, clarityGoal: focus === 'crush' ? 'mixed_signals' : 'communication', ...extra },
    people: [
      {
        name: 'Alex',
        sign: 'Aries',
        element: 'fire',
        birthDate: '1995-04-02',
        moon: {
          sign: 'Aries', precision: 'date-only', need: 'honesty, momentum, and room to react',
          strength: 'direct emotional courage', watch: 'responding before feelings settle',
        },
        lifePath: { number: 7, theme: 'depth and reflection', strength: 'discernment', watch: 'withdrawing' },
      },
      {
        name: 'Jordan',
        sign: 'Libra',
        element: 'air',
        birthDate: '1994-10-10',
        moon: {
          sign: 'Cancer', precision: 'date-only', need: 'safety, closeness, and thoughtful reassurance',
          strength: 'protective emotional attunement', watch: 'withdrawing when care feels uncertain',
        },
        lifePath: { number: 11, theme: 'heightened sensitivity', strength: 'intuition', watch: 'absorbing tension' },
      },
    ],
    breakdown: { chemistry: 88, communication: 80, stability: 64, growth: 75, intuition: 79, overall: 82 },
  };
}

function mockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    setHeader(key, value) { this.headers[key] = value; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
    end(payload) { this.body = payload; return this; },
  };
}

// ---------- tokens ----------

test('signed retention tokens are scoped to one purpose and reject tampering', () => {
  const token = createSignedToken('partner', PURCHASE_ID, SECRET);
  assert.equal(verifySignedToken('partner', token, SECRET), PURCHASE_ID);
  assert.equal(verifySignedToken('ladder', token, SECRET), null);
  assert.equal(verifySignedToken('partner', `${token}x`, SECRET), null);
  assert.equal(verifySignedToken('partner', token, 'other-secret'), null);
  assert.equal(verifySignedToken('partner', 'not-a-token', SECRET), null);
});

// ---------- edition ladder ----------

test('edition ladder offers Full after Crush and Moon or Life Path after Full', () => {
  assert.deepEqual(getNextEditionOffers('crush', { env: {} }).map((offer) => offer.focus), ['full_compatibility']);
  assert.deepEqual(
    getNextEditionOffers('full_compatibility', { env: {} }).map((offer) => offer.focus),
    ['moon_sign', 'life_path'],
  );
  const [plain] = getNextEditionOffers('crush', { env: {} });
  assert.equal(plain.discounted, false);
  assert.equal(plain.priceLabel, '$9.99');
});

test('Crush to Full discount only applies with a valid env-configured price', () => {
  const env = { STRIPE_LADDER_FULL_PRICE_ID: 'price_ladder', STRIPE_LADDER_FULL_AMOUNT_CENTS: '699' };
  const [offer] = getNextEditionOffers('crush', { env, purchaseId: PURCHASE_ID, tokenSecret: SECRET });
  assert.equal(offer.discounted, true);
  assert.equal(offer.priceLabel, '$6.99');
  assert.equal(JSON.stringify(offer).includes('price_ladder'), false);
  assert.equal(verifySignedToken('ladder', offer.ladderToken, SECRET), PURCHASE_ID);
  assert.equal(getLadderPricing({ STRIPE_LADDER_FULL_PRICE_ID: 'prod_x', STRIPE_LADDER_FULL_AMOUNT_CENTS: '699' }).crushToFull, null);
  assert.equal(getLadderPricing({ STRIPE_LADDER_FULL_PRICE_ID: 'price_x', STRIPE_LADDER_FULL_AMOUNT_CENTS: '1299' }).crushToFull, null);
  assert.equal(getNextEditionOffers('full_compatibility', { env }).some((item) => item.discounted), false);
});

function checkoutStore({ priorFocus = 'crush', priorStatus = 'delivered', priorResultId = 'result-copy' } = {}) {
  const calls = { results: [], purchases: [] };
  return {
    calls,
    findResultById: async () => ({
      id: 'result-copy',
      share_slug: 'purchase-abc',
      mode: 'pair',
      relationship_type: 'love',
      result_payload: pairResult(priorFocus),
    }),
    findPurchaseWithResult: async () => ({
      id: PURCHASE_ID,
      status: priorStatus,
      result_id: priorResultId,
      result: { result_payload: pairResult(priorFocus) },
    }),
    insertResult: async (record) => { calls.results.push(record); return { id: 'new-result' }; },
    insertPurchase: async (record) => { calls.purchases.push(record); return { id: 'new-purchase', ...record }; },
    updatePurchase: async () => ({}),
  };
}

function fakeStripe(sink) {
  return {
    checkout: {
      sessions: {
        create: async (payload) => { sink.payload = payload; return { id: 'cs_1', url: 'https://stripe.test/cs_1' }; },
      },
    },
  };
}

test('ladder checkout switches the edition and uses the discounted price only with a valid upgrade token', async () => {
  const sink = {};
  const store = checkoutStore();
  const ladderPricing = { crushToFull: { priceId: 'price_ladder', amountCents: 699 } };
  await createCheckout({
    resultId: 'result-copy',
    email: 'buyer@example.com',
    reportFocus: 'full_compatibility',
    ladder: createSignedToken('ladder', PURCHASE_ID, SECRET),
  }, {
    store, stripe: fakeStripe(sink), appUrl: 'https://matchbybirth.com', priceId: 'price_standard',
    ladderSecret: SECRET, ladderPricing,
  });

  assert.equal(store.calls.results[0].result_payload.reportContext.focus, 'full_compatibility');
  assert.equal(store.calls.purchases[0].amount_cents, 699);
  assert.deepEqual(sink.payload.line_items, [{ price: 'price_ladder', quantity: 1 }]);
  assert.equal(sink.payload.metadata.report_focus, 'full_compatibility');
  assert.equal(sink.payload.metadata.upgrade_discounted, 'true');
});

test('ladder checkout rejects forged tokens, undelivered reports, and steps off the ladder', async () => {
  const base = { appUrl: 'https://matchbybirth.com', priceId: 'price_standard', ladderSecret: SECRET };
  const input = (overrides = {}) => ({
    resultId: 'result-copy',
    email: 'buyer@example.com',
    reportFocus: 'full_compatibility',
    ladder: createSignedToken('ladder', PURCHASE_ID, SECRET),
    ...overrides,
  });
  await assert.rejects(
    () => createCheckout(input({ ladder: createSignedToken('partner', PURCHASE_ID, SECRET) }), { ...base, store: checkoutStore(), stripe: fakeStripe({}) }),
    /Invalid upgrade link/,
  );
  await assert.rejects(
    () => createCheckout(input(), { ...base, store: checkoutStore({ priorStatus: 'paid' }), stripe: fakeStripe({}) }),
    /Invalid upgrade link/,
  );
  await assert.rejects(
    () => createCheckout(input(), { ...base, store: checkoutStore({ priorResultId: 'someone-else' }), stripe: fakeStripe({}) }),
    /Invalid upgrade link/,
  );
  await assert.rejects(
    () => createCheckout(input({ reportFocus: 'moon_sign' }), { ...base, store: checkoutStore(), stripe: fakeStripe({}) }),
    /not available as an upgrade/,
  );
});

test('checkout stores the pre-checkout situation without leaking it beyond a safe key', async () => {
  const sink = {};
  const store = checkoutStore({ priorFocus: 'crush' });
  await createCheckout({
    resultId: 'result-copy',
    email: 'buyer@example.com',
    situation: 'long_distance',
  }, { store, stripe: fakeStripe(sink), appUrl: 'https://matchbybirth.com', priceId: 'price_standard' });
  assert.equal(store.calls.results[0].result_payload.reportContext.situation, 'long_distance');
  assert.equal(sink.payload.metadata.situation, 'long_distance');
  assert.equal(store.calls.purchases[0].amount_cents, 999);

  const ignored = checkoutStore();
  await createCheckout({ resultId: 'result-copy', email: 'buyer@example.com', situation: '<script>' }, {
    store: ignored, stripe: fakeStripe({}), appUrl: 'https://matchbybirth.com', priceId: 'price_standard',
  });
  assert.equal('situation' in ignored.calls.results[0].result_payload.reportContext, false);
});

// ---------- report generator ----------

test('every edition opens with a validated headline and ends with one next-edition question', () => {
  for (const focus of Object.keys(REPORT_BLUEPRINTS)) {
    const result = pairResult(focus);
    const report = fallbackReport(result);
    assert.equal(isValidHeadline(report.headline), true, focus);
    assert.match(report.nextQuestion, /\?$/);
    assert.equal(report.nextQuestion.split('?').filter((part) => part.trim()).length, 1);
    assert.ok(report.nextEdition);
    assert.equal(validateReportQuality(report, result), true);
  }
  assert.equal(fallbackReport(pairResult('crush')).headline, 'Strong pull, slow trust');
  assert.equal(fallbackReport(pairResult('crush')).nextEdition, 'full_compatibility');
});

test('section titles are hooks while section keys stay unchanged', () => {
  const full = REPORT_BLUEPRINTS.full_compatibility.sections;
  assert.deepEqual(full.map(([key]) => key), [
    'core_pattern', 'strongest_asset', 'watch_pattern', 'conversation_style', 'emotional_pace',
    'reliability', 'repair', 'words_to_use', 'seven_day_plan',
  ]);
  assert.equal(Object.fromEntries(full).watch_pattern, "The fight you'll keep having");
  for (const blueprint of Object.values(REPORT_BLUEPRINTS)) {
    for (const [, title] of blueprint.sections) assert.doesNotMatch(title, /[—–]/);
  }
});

test('validateReportQuality requires a headline and a single closing question', () => {
  const result = pairResult('full_compatibility');
  const missingHeadline = { ...fallbackReport(result), headline: '' };
  assert.throws(() => validateReportQuality(missingHeadline, result), /headline/);
  const soulmate = { ...fallbackReport(result), headline: 'Soulmate energy, guaranteed' };
  assert.throws(() => validateReportQuality(soulmate, result), /headline/);
  const twoQuestions = { ...fallbackReport(result), nextQuestion: 'Why? And why not?' };
  assert.throws(() => validateReportQuality(twoQuestions, result), /one open question/);
});

test('situation reaches the model prompt and the fallback overview', async () => {
  const result = pairResult('crush', { situation: 'fighting' });
  let requestBody;
  const fallback = fallbackReport(result);
  const generated = {
    title: fallback.title,
    headline: '12 reasons this works',
    overview: fallback.overview,
    sections: fallback.sections.map((section) => ({ ...section, title: 'Model title' })),
    closing: fallback.closing,
  };
  const report = await generateStructuredReport(result, {
    apiKey: 'key',
    fetchImpl: async (_url, request) => {
      requestBody = JSON.parse(request.body);
      return { ok: true, json: async () => ({ content: [{ text: JSON.stringify(generated) }] }) };
    },
  });
  assert.match(requestBody.messages[0].content, /Right now you are fighting a lot/);
  assert.match(requestBody.system, /Strong pull, slow trust/);
  assert.match(JSON.stringify(requestBody.messages[0].content), /headline/);
  assert.equal(report.model, 'claude-haiku-4-5-20251001');
  assert.equal(report.headline, 'Strong pull, slow trust', 'invalid model headline falls back');
  assert.equal(report.sections[0].title, REPORT_BLUEPRINTS.crush.sections[0][1], 'blueprint owns titles');
  assert.equal(report.situation, 'fighting');
  assert.match(fallback.overview, /right now you are fighting a lot/);
});

// ---------- fulfillment: private page link + check-in scheduling ----------

function fulfillmentStore(updates) {
  return {
    findPurchaseWithResult: async () => ({
      id: PURCHASE_ID,
      result_id: 'result-id',
      email: 'buyer@example.com',
      status: 'paid',
      delivery_attempts: 0,
      result: { id: 'result-id', result_payload: pairResult('crush', { situation: 'just_started' }) },
    }),
    updatePurchase: async (id, values) => updates.push({ id, values }),
    findReportByPurchaseId: async () => null,
    insertReport: async (record) => ({ ...record, id: 'report-id' }),
    updateReport: async () => ({}),
    updateResult: async () => ({}),
  };
}

test('fulfillPurchase links the tokenized report page and schedules a day-7 check-in', async () => {
  const updates = [];
  let scheduled;
  let emailInput;
  let generateOptions;
  const result = await fulfillPurchase(PURCHASE_ID, {
    store: fulfillmentStore(updates),
    appUrl: 'https://matchbybirth.com',
    tokenSecret: SECRET,
    generateReport: async (payload, options) => { generateOptions = options; return fallbackReport(payload, options); },
    sendReportEmail: async (input) => { emailInput = input; return { id: 'email-id' }; },
    scheduleCheckin: async (record) => { scheduled = record; },
  });
  const { token } = createReportAccess(PURCHASE_ID, SECRET);
  assert.equal(result.reportUrl, `https://matchbybirth.com/report/${token}`);
  assert.equal(emailInput.reportUrl, result.reportUrl);
  assert.equal(verifySignedToken('partner', emailInput.partnerUrl.split('/partner/')[1], SECRET), PURCHASE_ID);
  assert.equal(generateOptions.situation, 'just_started');
  assert.equal(scheduled.purchase_id, PURCHASE_ID);
  assert.equal(scheduled.report_focus, 'crush');
  const delivered = updates.find((update) => update.values.status === 'delivered');
  assert.equal(Date.parse(scheduled.send_after) - Date.parse(delivered.values.delivered_at), CHECKIN_DELAY_MS);
});

test('a failed check-in schedule never fails a delivered report', async () => {
  const updates = [];
  const response = await fulfillPurchase(PURCHASE_ID, {
    store: fulfillmentStore(updates),
    appUrl: 'https://matchbybirth.com',
    tokenSecret: SECRET,
    generateReport: async (payload) => fallbackReport(payload),
    sendReportEmail: async () => ({ id: 'email-id' }),
    scheduleCheckin: async () => { throw new Error('relation "report_checkins" does not exist'); },
  });
  assert.equal(response.status, 'delivered');
  assert.equal(updates.some((update) => update.values.status === 'failed'), false);
});

// ---------- check-ins ----------

test('sendDueCheckins emails three one-tap answers once and skips refunded purchases', async () => {
  const updates = [];
  const sent = [];
  const store = {
    listDueCheckins: async () => [
      { id: 'c1', purchase_id: PURCHASE_ID, email: 'buyer@example.com', report_focus: 'crush', attempts: 0, purchase: { status: 'delivered' } },
      { id: 'c2', purchase_id: 'p2', email: 'refund@example.com', report_focus: 'crush', attempts: 0, purchase: { status: 'refunded' } },
    ],
    findPurchaseWithResult: async () => ({ result: { result_payload: pairResult('crush') } }),
    updateCheckin: async (id, values) => updates.push({ id, values }),
  };
  const summary = await sendDueCheckins({
    store,
    appUrl: 'https://matchbybirth.com',
    tokenSecret: SECRET,
    sendCheckinEmail: async (input) => { sent.push(input); return { id: 'email-1' }; },
  });
  assert.deepEqual(summary, { sent: 1, skipped: 1, failed: 0 });
  assert.equal(sent[0].idempotencyKey, 'report-checkin/c1');
  assert.deepEqual(Object.keys(sent[0].answerUrls), ['helped', 'mixed', 'harder']);
  assert.match(sent[0].answerUrls.helped, /^https:\/\/matchbybirth\.com\/api\/checkin-answer\?t=c1\.[^&]+&a=helped$/);
  assert.equal(updates.find((update) => update.id === 'c1').values.status, 'sent');
  assert.equal(updates.find((update) => update.id === 'c2').values.status, 'skipped');

  const html = renderCheckinEmail({ names: 'Alex & Jordan', focus: 'crush', answerUrls: sent[0].answerUrls });
  assert.match(html, /How did the 7-day plan go\?/);
  assert.equal((html.match(/api\/checkin-answer/g) || []).length, 3);
});

test('check-in answers are recorded from a signed link and the follow-up offers the next edition', async () => {
  const updates = [];
  const store = {
    findCheckinById: async (id) => ({ id, purchase_id: PURCHASE_ID, report_focus: 'crush', answer: null }),
    updateCheckin: async (id, values) => updates.push({ id, values }),
    findPurchaseWithResult: async () => ({
      id: PURCHASE_ID, status: 'delivered', result_id: 'result-copy', email: 'buyer@example.com',
      result: { result_payload: pairResult('crush') },
    }),
  };
  const token = buildAnswerUrls('c1', 'https://matchbybirth.com', SECRET).helped.match(/t=([^&]+)/)[1];
  const decoded = decodeURIComponent(token);
  const recorded = await recordCheckinAnswer({ token: decoded, answer: 'mixed' }, { store, tokenSecret: SECRET });
  assert.deepEqual(recorded, { checkinId: 'c1', answer: 'mixed' });
  assert.equal(updates[0].values.answer, 'mixed');

  await assert.rejects(() => recordCheckinAnswer({ token: 'c1.forged', answer: 'mixed' }, { store, tokenSecret: SECRET }), /Invalid check-in link/);
  await assert.rejects(() => recordCheckinAnswer({ token: decoded, answer: 'great' }, { store, tokenSecret: SECRET }), /Unknown answer/);

  const followUp = await getCheckinFollowUp({ token: decoded, answer: 'harder' }, { store, tokenSecret: SECRET });
  assert.equal(followUp.followUp.title, 'Slow it down');
  assert.equal(followUp.offers[0].focus, 'full_compatibility');
  assert.equal(followUp.resultId, 'result-copy');
});

// ---------- monthly forecast ----------

test('lunar dates for the forecast come from the ephemeris', () => {
  const december = lunarEventsForMonth('2026-12').map((event) => `${event.name} ${event.day}`);
  assert.deepEqual(december, ['New Moon 9', 'Full Moon 24']);
});

test('the monthly focus rotates through score areas starting from the lowest', () => {
  const result = pairResult('full_compatibility');
  const { buildReportFacts } = require('../api/_lib/report-generator.cjs');
  const facts = buildReportFacts(result);
  const months = ['2027-01', '2027-02', '2027-03', '2027-04', '2027-05'].map((month) => getMonthFocus(facts, month).key);
  assert.equal(new Set(months).size, 5);
});

test('fallback forecast passes the shared safety validation and names the pair', () => {
  const result = pairResult('full_compatibility');
  const forecast = fallbackForecast(result, '2026-12');
  assert.equal(validateForecast(forecast, result), true);
  const serialized = JSON.stringify(forecast);
  assert.match(serialized, /Alex/);
  assert.match(serialized, /December 9/);
  assert.doesNotMatch(serialized, /1995|birthDate|guarantee|soulmate|—/);
  assert.throws(
    () => validateForecast({ ...forecast, overview: `${forecast.overview} You are destined to last.` }, result),
    /safety/,
  );
});

test('generated forecasts fall back when the model breaks the safety rules', async () => {
  const result = pairResult('full_compatibility');
  const bad = {
    headline: 'Destined month',
    overview: 'This is guaranteed to be your best month.',
    moments: [{ key: 'start', body: 'x' }, { key: 'name', body: 'y' }, { key: 'focus', body: 'z' }],
    tryThis: 'Try it.',
  };
  const forecast = await generateMonthlyForecast(result, {
    month: '2026-12',
    apiKey: 'key',
    fetchImpl: async () => ({ ok: true, json: async () => ({ content: [{ text: JSON.stringify(bad) }] }) }),
  });
  assert.equal(forecast.model, 'fallback-forecast-v1');
});

test('runMonthlyForecasts sends one forecast per member per month', async () => {
  const sent = [];
  const inserted = [];
  const store = {
    listActiveMembers: async () => [
      { email: 'member@example.com', result_id: 'r1' },
      { email: 'done@example.com', result_id: 'r2' },
    ],
    findForecast: async (email) => (email === 'done@example.com' ? { id: 'f0', emailed_at: '2026-12-01' } : null),
    findResultById: async () => ({ mode: 'pair', result_payload: pairResult('full_compatibility') }),
    insertForecast: async (record) => { inserted.push(record); return { id: 'f1', ...record }; },
    updateForecast: async () => ({}),
  };
  const summary = await runMonthlyForecasts({
    store,
    appUrl: 'https://matchbybirth.com',
    tokenSecret: SECRET,
    now: () => new Date('2026-12-05T15:00:00Z'),
    sendForecastEmail: async (input) => { sent.push(input); return { id: 'e1' }; },
  });
  assert.deepEqual(summary, { month: '2026-12', sent: 1, skipped: 1, failed: 0 });
  assert.equal(inserted[0].month, '2026-12');
  assert.equal(inserted[0].access_token_hash, hashAccessToken(sent[0].forecastUrl.split('/forecast/')[1]));
  assert.match(sent[0].idempotencyKey, /^pair-forecast\/2026-12\/[a-f0-9]{24}$/);
  assert.match(sent[0].unsubscribeUrl, /\/unsubscribe\?email=member%40example\.com&token=/);
});

test('subscription webhooks mark membership active and canceled', async () => {
  let upserted;
  let updated;
  const store = {
    claimWebhookEvent: async () => true,
    completeWebhookEvent: async () => ({}),
    upsertSubscriber: async (record) => { upserted = record; },
    updateSubscriberByEmail: async (_email, values) => { updated = values; },
  };
  await processStripeEvent({
    id: 'evt_sub', type: 'checkout.session.completed',
    data: { object: { payment_status: 'paid', customer_email: 'member@example.com', metadata: { checkout_type: 'subscription', result_id: 'r1' } } },
  }, { store, fulfillPurchase: async () => {} });
  assert.equal(upserted.membership_status, 'active');
  assert.equal(upserted.result_id, 'r1');
  await processStripeEvent({
    id: 'evt_cancel', type: 'customer.subscription.deleted',
    data: { object: { metadata: { email: 'member@example.com' } } },
  }, { store, fulfillPurchase: async () => {} });
  assert.equal(updated.membership_status, 'canceled');
});

// ---------- share card + partner teaser ----------

test('story card is 1080x1920 with score and one line and no private details', () => {
  const svg = buildStoryCardSvg(pairResult('crush'), { line: 'Strong pull, slow trust' });
  assert.match(svg, /width="1080" height="1920"/);
  assert.match(svg, /82%/);
  assert.match(svg, /Strong pull, slow trust/);
  assert.doesNotMatch(svg, /1995|1994|birthDate/);
  const escaped = buildStoryCardSvg(pairResult('crush'), { line: '<script>' });
  assert.equal(escaped.includes('<script>'), false);
});

test('partner teaser shows each side from calculated evidence only', () => {
  const teaser = buildPartnerTeaser(
    { result_id: 'result-copy', email: 'buyer@example.com', result: { result_payload: pairResult('crush') } },
    { content: { focus: 'crush', headline: 'Strong pull, slow trust', sections: [{ body: 'PRIVATE BODY TEXT' }] } },
  );
  const serialized = JSON.stringify(teaser);
  assert.deepEqual(teaser.names, ['Alex', 'Jordan']);
  assert.equal(teaser.sides[1].moonSign, 'Cancer');
  assert.equal(teaser.lockedSections.length, 9);
  assert.doesNotMatch(serialized, /buyer@example\.com|1995-04-02|PRIVATE BODY TEXT|birthDate/);
});

// ---------- API handlers ----------

test('report API loads a report by its private token alone and returns retention links', async () => {
  const { token, tokenHash } = createReportAccess(PURCHASE_ID, SECRET);
  const report = fallbackReport(pairResult('crush'));
  let lookedUp;
  const handler = createReportHandler({
    env: { REPORT_TOKEN_SECRET: SECRET, APP_URL: 'https://matchbybirth.com', STRIPE_SUBSCRIPTION_PRICE_ID: 'price_sub' },
    store: {
      findReportByAccessTokenHash: async (hash) => {
        lookedUp = hash;
        return {
          content: report,
          purchase: { id: PURCHASE_ID, status: 'delivered', email: 'buyer@example.com', result_id: 'result-copy', result: { result_payload: pairResult('crush') } },
        };
      },
    },
  });
  const res = mockRes();
  await handler({ method: 'GET', query: { token } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(lookedUp, tokenHash);
  assert.equal(res.body.links.reportUrl, `https://matchbybirth.com/report/${token}`);
  assert.match(res.body.links.partnerUrl, /\/partner\//);
  assert.match(res.body.links.storyCardUrl, /^\/api\/story-card\?token=/);
  assert.equal(res.body.nextOffers[0].focus, 'full_compatibility');
  assert.equal(res.body.membership.available, true);
  assert.equal(res.headers['Cache-Control'], 'private, no-store');

  const missing = mockRes();
  await handler({ method: 'GET', query: { token: 'short' } }, missing);
  assert.equal(missing.statusCode, 404);
});

test('retention cron requires the cron secret and stays off until enabled', async () => {
  const unauthorized = mockRes();
  await createRetentionJobsHandler({ env: { CRON_SECRET: 'cron' } })({ method: 'GET', headers: {} }, unauthorized);
  assert.equal(unauthorized.statusCode, 401);

  const disabled = mockRes();
  await createRetentionJobsHandler({ env: { CRON_SECRET: 'cron' } })(
    { method: 'GET', headers: { authorization: 'Bearer cron' } },
    disabled,
  );
  assert.equal(disabled.statusCode, 200);
  assert.match(disabled.body.skipped, /RETENTION_EMAILS_ENABLED/);
});

test('report email carries the headline, the saved-link note, the partner link, and the next question', () => {
  const report = fallbackReport(pairResult('crush'));
  const html = renderReportEmail(report, 'https://matchbybirth.com/report/abc', 'https://matchbybirth.com/partner/x.y');
  assert.match(html, /Strong pull, slow trust/);
  assert.match(html, /private page for this pair/);
  assert.match(html, /partner\/x\.y/);
  assert.match(html, /The question this report leaves open/);
  assert.match(html, /not professional relationship advice/);
});

// ---------- wiring ----------

test('retention routes, pages, and the cron are wired', () => {
  const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  for (const source of ['/report/:token', '/partner/:token', '/forecast/:token', '/check-in/:token']) {
    assert.ok(vercel.rewrites.some((rule) => rule.source === source), source);
    assert.ok(vercel.headers.some((rule) => rule.source === source
      && rule.headers.some((header) => header.key === 'X-Robots-Tag' && /noindex/.test(header.value))), source);
  }
  assert.ok(vercel.crons.some((cron) => cron.path === '/api/run-retention-jobs'));

  const router = fs.readFileSync(path.join(root, 'api/index.js'), 'utf8');
  for (const route of ['/api/checkin', '/api/checkin-answer', '/api/forecast', '/api/partner', '/api/run-retention-jobs', '/api/story-card']) {
    assert.match(router, new RegExp(`'${route.replace(/\//g, '\\/')}'`));
  }

  const app = fs.readFileSync(path.join(root, 'apps/web/src/App.jsx'), 'utf8');
  for (const route of ['/report/:token', '/partner/:token', '/check-in/:token', '/forecast/:token']) {
    assert.match(app, new RegExp(route.replace(/\//g, '\\/')));
  }

  const modal = fs.readFileSync(path.join(root, 'apps/web/src/components/SaveResultModal.jsx'), 'utf8');
  assert.match(modal, /What's going on right now\?/);
  assert.match(modal, /situation/);

  const migration = fs.readFileSync(path.join(root, 'supabase/migrations/20261205090000_report_retention.sql'), 'utf8');
  assert.match(migration, /create table if not exists public\.report_checkins/);
  assert.match(migration, /create table if not exists public\.pair_forecasts/);
  assert.match(migration, /membership_status/);
  assert.match(migration, /enable row level security/);
});
