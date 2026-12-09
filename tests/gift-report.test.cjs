const test = require('node:test');
const assert = require('node:assert/strict');

const { createCheckout, normalizeGift } = require('../api/_lib/checkout-service.cjs');
const { renderReportEmail } = require('../api/_lib/email-service.cjs');

test('normalizeGift ignores disabled gifts and requires a recipient name', () => {
  assert.equal(normalizeGift(undefined), null);
  assert.equal(normalizeGift({ enabled: false, recipientName: 'Sam' }), null);
  assert.throws(() => normalizeGift({ enabled: true, recipientName: '   ' }), /name of the person/);
});

test('normalizeGift trims, strips markup characters and caps lengths', () => {
  const gift = normalizeGift({
    enabled: true,
    recipientName: '  <b>Sam</b>  ',
    fromName: 'Ri'.repeat(50),
    note: 'x'.repeat(400),
  });
  assert.equal(gift.recipientName, 'b Sam /b');
  assert.equal(gift.fromName.length, 60);
  assert.equal(gift.note.length, 280);
});

test('createCheckout stores the gift on the purchase result and flags Stripe metadata', async () => {
  let purchaseResultRecord;
  let stripePayload;
  const store = {
    findResultById: async () => ({
      id: 'result-id', share_slug: 'share-slug', mode: 'pair',
      result_payload: { mode: 'pair', people: [{ name: 'A' }, { name: 'B' }] },
    }),
    insertResult: async (record) => { purchaseResultRecord = record; return { ...record, id: 'pr-id' }; },
    insertPurchase: async (record) => ({ ...record, id: 'purchase-id' }),
    updatePurchase: async () => ({}),
  };
  const stripe = { checkout: { sessions: { create: async (payload) => { stripePayload = payload; return { id: 'cs_1', url: 'https://checkout.stripe.test' }; } } } };
  await createCheckout({
    resultId: 'result-id', email: 'buyer@example.com',
    gift: { enabled: true, recipientName: 'Mom', fromName: 'Ali', note: 'Merry Christmas' },
  }, { store, stripe, appUrl: 'https://matchbybirth.com', priceId: 'price_123' });
  assert.deepEqual(purchaseResultRecord.result_payload.reportContext.gift, { recipientName: 'Mom', fromName: 'Ali', note: 'Merry Christmas' });
  assert.equal(stripePayload.metadata.is_gift, 'true');
  assert.equal(stripePayload.line_items[0].price, 'price_123');
  assert.ok(!JSON.stringify(stripePayload.metadata).includes('Mom'));
});

test('gift email shows recipient, sender and escaped note', () => {
  const html = renderReportEmail(
    { title: 'A & B', overview: 'o', sections: [], closing: 'c' },
    'https://matchbybirth.com/report?x=1',
    { recipientName: 'Mom', fromName: 'Ali', note: 'Read <this>' },
  );
  assert.match(html, /A gift for Mom from Ali/);
  assert.match(html, /Read &lt;this&gt;/);
  const plain = renderReportEmail({ title: 't', overview: 'o', sections: [], closing: 'c' }, 'https://x');
  assert.doesNotMatch(plain, /A gift for/);
});
