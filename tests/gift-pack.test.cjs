const assert = require('node:assert/strict');
const test = require('node:test');

const {
  GIFT_PACK_OFFER,
  completeGiftPack,
  createGiftPackCheckout,
  getGiftPackStatus,
} = require('../api/_lib/gift-pack-service.cjs');
const { generateGiftCode, normalizeGiftCode } = require('../api/_lib/gift-code.cjs');
const { createCheckout, REPORT_OFFERS } = require('../api/_lib/checkout-service.cjs');
const { processStripeEvent } = require('../api/_lib/webhook-service.cjs');
const { renderGiftPackEmail } = require('../api/_lib/email-service.cjs');

function createMemoryStore() {
  const db = { packs: new Map(), codes: [], purchases: new Map(), results: new Map(), webhooks: new Set() };
  let seq = 0;
  const id = (prefix) => `${prefix}-${++seq}`;
  const store = {
    db,
    isConfigured: () => false,
    async insertGiftPack(record) {
      const row = { ...record, id: id('pack') };
      db.packs.set(row.id, row);
      return { ...row };
    },
    async updateGiftPack(packId, values) {
      const row = db.packs.get(packId);
      if (!row) return null;
      Object.assign(row, values);
      return { ...row };
    },
    async findGiftPackById(packId) {
      const row = db.packs.get(packId);
      return row ? { ...row } : null;
    },
    async findGiftPackBySessionId(sessionId) {
      const row = [...db.packs.values()].find((pack) => pack.stripe_checkout_session_id === sessionId);
      return row ? { ...row } : null;
    },
    async findGiftPackByPaymentIntent(paymentIntentId) {
      return [...db.packs.values()].find((pack) => pack.stripe_payment_intent_id === paymentIntentId) || null;
    },
    async insertGiftCodesIfMissing(records) {
      for (const record of records) {
        const exists = db.codes.some((row) => row.gift_pack_id === record.gift_pack_id && row.slot === record.slot);
        if (!exists) db.codes.push({ ...record, id: id('code'), redeemed_at: null, redeemed_purchase_id: null });
      }
    },
    async listGiftCodesByPack(packId) {
      return db.codes.filter((row) => row.gift_pack_id === packId).sort((a, b) => a.slot - b.slot).map((row) => ({ ...row }));
    },
    async findGiftCodeByCode(code) {
      const row = db.codes.find((item) => item.code === code);
      if (!row) return null;
      const pack = db.packs.get(row.gift_pack_id);
      return { ...row, gift_pack: { id: pack.id, status: pack.status } };
    },
    async claimGiftCode(codeId, purchaseId) {
      const row = db.codes.find((item) => item.id === codeId && item.redeemed_at === null);
      if (!row) return null;
      row.redeemed_at = new Date().toISOString();
      row.redeemed_purchase_id = purchaseId;
      return { ...row };
    },
    async findResultById(resultId) {
      return db.results.get(resultId) || null;
    },
    async insertResult(record) {
      const row = { ...record, id: id('result') };
      db.results.set(row.id, row);
      return row;
    },
    async insertPurchase(record) {
      const row = { ...record, id: id('purchase') };
      db.purchases.set(row.id, row);
      return { ...row };
    },
    async updatePurchase(purchaseId, values) {
      const row = db.purchases.get(purchaseId);
      Object.assign(row, values);
      return { ...row };
    },
    async findPurchaseByPaymentIntent() {
      return null;
    },
    async claimWebhookEvent(eventId) {
      if (db.webhooks.has(eventId)) return false;
      db.webhooks.add(eventId);
      return true;
    },
    async completeWebhookEvent() {
      return {};
    },
  };
  db.results.set('free-result', {
    id: 'free-result',
    share_slug: 'share-1',
    mode: 'pair',
    relationship_type: 'love',
    result_payload: { mode: 'pair', score: 72, people: [{ name: 'A' }, { name: 'B' }] },
  });
  return store;
}

function stripeRecorder() {
  const calls = [];
  return {
    calls,
    checkout: {
      sessions: {
        create: async (payload, options) => {
          calls.push({ payload, options });
          return { id: `cs_test_${calls.length}`, url: 'https://checkout.stripe.com/c/pay/test' };
        },
        retrieve: async () => ({ payment_status: 'unpaid', metadata: {} }),
      },
    },
  };
}

async function paidPack(store, sendGiftPackEmail = async () => ({ id: 'email-1' })) {
  const stripe = stripeRecorder();
  const { giftPackId } = await createGiftPackCheckout({ email: 'Buyer@Example.com' }, {
    store, stripe, appUrl: 'https://matchbybirth.com',
  });
  const done = await completeGiftPack(giftPackId, { paymentIntentId: 'pi_1' }, {
    store, sendGiftPackEmail, appUrl: 'https://matchbybirth.com',
  });
  return { giftPackId, codes: done.codes.map((row) => row.code) };
}

test('gift pack checkout charges $24.99 once with inline price data and gift_pack metadata', async () => {
  const store = createMemoryStore();
  const stripe = stripeRecorder();
  const response = await createGiftPackCheckout({ email: 'buyer@example.com' }, {
    store, stripe, appUrl: 'https://matchbybirth.com',
  });

  assert.equal(stripe.calls.length, 1);
  const { payload, options } = stripe.calls[0];
  assert.equal(payload.mode, 'payment');
  assert.equal(payload.line_items.length, 1);
  assert.equal(payload.line_items[0].quantity, 1);
  assert.equal(payload.line_items[0].price_data.currency, 'usd');
  assert.equal(payload.line_items[0].price_data.unit_amount, 2499);
  assert.match(payload.line_items[0].price_data.product_data.name, /gift pack: 3 compatibility reports/);
  assert.equal(payload.metadata.checkout_type, 'gift_pack');
  assert.equal(payload.metadata.gift_pack_id, response.giftPackId);
  assert.match(payload.success_url, /\/gift-pack-success\?session_id=\{CHECKOUT_SESSION_ID\}$/);
  assert.equal(options.idempotencyKey, `gift-pack-checkout:${response.giftPackId}`);

  const pack = store.db.packs.get(response.giftPackId);
  assert.equal(pack.amount_cents, 2499);
  assert.equal(pack.code_count, 3);
  assert.equal(pack.status, 'checkout_created');
  assert.equal(pack.stripe_checkout_session_id, 'cs_test_1');
});

test('single report price is unchanged at $9.99', () => {
  assert.equal(REPORT_OFFERS.standard.amountCents, 999);
  assert.equal(GIFT_PACK_OFFER.amountCents, 2499);
  assert.ok(GIFT_PACK_OFFER.amountCents < GIFT_PACK_OFFER.singleAmountCents * 3);
});

test('gift codes are formatted, unambiguous and normalized from loose input', () => {
  const code = generateGiftCode();
  assert.match(code, /^MBB-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/);
  assert.equal(normalizeGiftCode(code.toLowerCase().replace(/-/g, ' ')), code);
  assert.equal(normalizeGiftCode('ABCD2345'), 'MBB-ABCD-2345');
  assert.equal(normalizeGiftCode('MBB-ABCD-234O'), null);
  assert.equal(normalizeGiftCode(''), null);
});

test('paid webhook creates exactly 3 codes and retries do not create more or resend email', async () => {
  const store = createMemoryStore();
  const stripe = stripeRecorder();
  const { giftPackId } = await createGiftPackCheckout({ email: 'buyer@example.com' }, {
    store, stripe, appUrl: 'https://matchbybirth.com',
  });
  const emails = [];
  const completeGiftPackDep = (packId, payment) => completeGiftPack(packId, payment, {
    store,
    appUrl: 'https://matchbybirth.com',
    sendGiftPackEmail: async (input) => { emails.push(input); return { id: 'email-1' }; },
  });
  const event = (eventId, type = 'checkout.session.completed') => ({
    id: eventId,
    type,
    data: {
      object: {
        payment_status: 'paid',
        payment_intent: 'pi_123',
        customer_details: { email: 'buyer@example.com' },
        metadata: { checkout_type: 'gift_pack', gift_pack_id: giftPackId },
      },
    },
  });
  const deps = {
    store,
    completeGiftPack: completeGiftPackDep,
    fulfillPurchase: async () => { throw new Error('report fulfillment must not run for a pack'); },
  };

  assert.equal(await processStripeEvent(event('evt_1'), deps), 'processed');
  const firstCodes = (await store.listGiftCodesByPack(giftPackId)).map((row) => row.code);
  assert.equal(firstCodes.length, 3);
  assert.equal(new Set(firstCodes).size, 3);

  // Same event redelivered, and a second event type for the same session.
  assert.equal(await processStripeEvent(event('evt_1'), deps), 'duplicate');
  assert.equal(await processStripeEvent(event('evt_2', 'checkout.session.async_payment_succeeded'), deps), 'processed');
  // Direct retry, as the success page fallback would do.
  await completeGiftPackDep(giftPackId, { paymentIntentId: 'pi_123' });

  const codesAfter = (await store.listGiftCodesByPack(giftPackId)).map((row) => row.code);
  assert.deepEqual(codesAfter, firstCodes);
  assert.equal(store.db.codes.length, 3);
  assert.equal(emails.length, 1);
  assert.deepEqual(emails[0].codes, firstCodes);
  assert.equal(emails[0].to, 'buyer@example.com');
  assert.equal(emails[0].idempotencyKey, `gift-pack-delivery/${giftPackId}`);
  const pack = store.db.packs.get(giftPackId);
  assert.equal(pack.status, 'paid');
  assert.equal(pack.stripe_payment_intent_id, 'pi_123');
});

test('unpaid gift pack session creates no codes', async () => {
  const store = createMemoryStore();
  const { giftPackId } = await createGiftPackCheckout({ email: 'buyer@example.com' }, {
    store, stripe: stripeRecorder(), appUrl: 'https://matchbybirth.com',
  });
  const result = await processStripeEvent({
    id: 'evt_unpaid',
    type: 'checkout.session.completed',
    data: { object: { payment_status: 'unpaid', metadata: { checkout_type: 'gift_pack', gift_pack_id: giftPackId } } },
  }, { store, completeGiftPack: () => { throw new Error('should not run'); } });
  assert.equal(result, 'payment_pending');
  assert.equal(store.db.codes.length, 0);
});

test('failed pack email keeps the codes and is retried with the same idempotency key', async () => {
  const store = createMemoryStore();
  let attempts = 0;
  const flakyEmail = async () => {
    attempts += 1;
    if (attempts === 1) throw new Error('provider down');
    return { id: 'email-ok' };
  };
  const { giftPackId, codes } = await paidPack(store, flakyEmail);
  assert.equal(codes.length, 3);
  assert.equal(store.db.packs.get(giftPackId).email_sent_at, undefined);
  await completeGiftPack(giftPackId, null, { store, sendGiftPackEmail: flakyEmail });
  assert.equal(attempts, 2);
  assert.ok(store.db.packs.get(giftPackId).email_sent_at);
});

test('success page status confirms payment with Stripe when the webhook has not landed', async () => {
  const store = createMemoryStore();
  const stripe = stripeRecorder();
  const { giftPackId, sessionId } = await createGiftPackCheckout({ email: 'buyer@example.com' }, {
    store, stripe, appUrl: 'https://matchbybirth.com',
  });
  stripe.checkout.sessions.retrieve = async () => ({
    payment_status: 'paid',
    payment_intent: 'pi_9',
    metadata: { gift_pack_id: giftPackId },
  });
  const status = await getGiftPackStatus(sessionId, { store, stripe, sendGiftPackEmail: async () => ({ id: 'e' }) });
  assert.equal(status.status, 'paid');
  assert.equal(status.codes.length, 3);
  assert.ok(status.codes.every((row) => row.redeemed === false));

  const again = await getGiftPackStatus(sessionId, { store, stripe, sendGiftPackEmail: async () => ({ id: 'e' }) });
  assert.deepEqual(again.codes, status.codes);
});

test('a gift code issues the standard report without Stripe, once', async () => {
  const store = createMemoryStore();
  const { codes } = await paidPack(store);
  const stripe = stripeRecorder();
  const deps = { store, stripe, appUrl: 'https://matchbybirth.com', priceId: 'prod_123' };

  const response = await createCheckout({
    resultId: 'free-result',
    email: 'friend@example.com',
    giftCode: codes[0].toLowerCase(),
  }, deps);

  assert.equal(stripe.calls.length, 0);
  assert.equal(response.redeemed, true);
  assert.match(response.url, /^https:\/\/matchbybirth\.com\/report-success\?session_id=giftcode_/);
  const purchase = store.db.purchases.get(response.purchaseId);
  assert.equal(purchase.status, 'paid');
  assert.equal(purchase.amount_cents, 0);
  assert.equal(purchase.email, 'friend@example.com');
  assert.equal(purchase.stripe_checkout_session_id, response.sessionId);
  const codeRow = store.db.codes.find((row) => row.code === codes[0]);
  assert.equal(codeRow.redeemed_purchase_id, response.purchaseId);

  await assert.rejects(
    createCheckout({ resultId: 'free-result', email: 'other@example.com', giftCode: codes[0] }, deps),
    /already been used/,
  );
  assert.equal(stripe.calls.length, 0);

  // Other codes in the pack still work.
  const second = await createCheckout({ resultId: 'free-result', email: 'b@example.com', giftCode: codes[1] }, deps);
  assert.equal(second.redeemed, true);
});

test('a code lost to a concurrent redemption leaves no paid purchase behind', async () => {
  const store = createMemoryStore();
  const { codes } = await paidPack(store);
  const realClaim = store.claimGiftCode;
  // Simulate another request claiming the code between lookup and claim.
  store.claimGiftCode = async (codeId) => {
    await realClaim(codeId, 'other-purchase');
    return realClaim(codeId, 'this-purchase');
  };
  await assert.rejects(
    createCheckout({ resultId: 'free-result', email: 'x@example.com', giftCode: codes[2] }, {
      store, stripe: stripeRecorder(), appUrl: 'https://matchbybirth.com', priceId: 'prod_123',
    }),
    /already been used/,
  );
  const paid = [...store.db.purchases.values()].filter((row) => row.status === 'paid');
  assert.equal(paid.length, 0);
});

test('invalid, unpaid-pack and refunded-pack codes are refused', async () => {
  const store = createMemoryStore();
  const deps = { store, stripe: stripeRecorder(), appUrl: 'https://matchbybirth.com', priceId: 'prod_123' };
  await assert.rejects(
    createCheckout({ resultId: 'free-result', email: 'x@example.com', giftCode: 'nope' }, deps),
    /not valid/,
  );
  await assert.rejects(
    createCheckout({ resultId: 'free-result', email: 'x@example.com', giftCode: 'MBB-AAAA-BBBB' }, deps),
    /not valid/,
  );

  const { giftPackId, codes } = await paidPack(store);
  store.db.packs.get(giftPackId).status = 'refunded';
  await assert.rejects(
    createCheckout({ resultId: 'free-result', email: 'x@example.com', giftCode: codes[0] }, deps),
    /not valid/,
  );
  assert.equal(deps.stripe.calls.length, 0);
});

test('gift codes do not apply to Deep Synastry', async () => {
  const store = createMemoryStore();
  const { codes } = await paidPack(store);
  store.db.results.get('free-result').result_payload.calculationMode = 'full-synastry';
  store.db.results.get('free-result').result_payload.synastry = { evidence: [{ label: 'Sun trine Moon' }] };
  await assert.rejects(
    createCheckout({ resultId: 'free-result', email: 'x@example.com', giftCode: codes[0], reportType: 'deep_synastry' }, {
      store, stripe: stripeRecorder(), appUrl: 'https://matchbybirth.com', priceId: 'prod_123',
    }),
    /standard report/,
  );
});

test('refund webhook marks the pack refunded', async () => {
  const store = createMemoryStore();
  const { giftPackId } = await paidPack(store);
  await processStripeEvent({
    id: 'evt_refund',
    type: 'charge.refunded',
    data: { object: { payment_intent: 'pi_1' } },
  }, { store });
  assert.equal(store.db.packs.get(giftPackId).status, 'refunded');
});

test('gift pack email lists every code and escapes them', () => {
  const html = renderGiftPackEmail(['MBB-AAAA-BBBB', 'MBB-CCCC-DDDD', '<b>'], 'https://matchbybirth.com/');
  assert.match(html, /MBB-AAAA-BBBB/);
  assert.match(html, /MBB-CCCC-DDDD/);
  assert.match(html, /&lt;b&gt;/);
  assert.match(html, /I have a gift code/);
  assert.doesNotMatch(html, /unlock|cosmic|delve|tapestry|navigate/i);
});
