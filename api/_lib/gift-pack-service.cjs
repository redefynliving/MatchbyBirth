'use strict';

const { CheckoutError, normalizeEmail, validateCheckoutInput } = require('./checkout-service.cjs');
const { recordFunnelEvent } = require('./funnel-service.cjs');
const { CODE_ALPHABET, generateGiftCode, normalizeGiftCode } = require('./gift-code.cjs');

const GIFT_PACK_OFFER = {
  checkoutType: 'gift_pack',
  codeCount: 3,
  amountCents: 2499,
  singleAmountCents: 999,
  currency: 'usd',
  name: 'Match by Birth gift pack: 3 compatibility reports',
  description: 'Three single-use gift codes. Each code gives one person a full compatibility report.',
};

async function createGiftPackCheckout(input, dependencies) {
  validateCheckoutInput(input);
  const { store, stripe, appUrl } = dependencies;
  if (!appUrl) throw new CheckoutError('Checkout is not configured.', 500);
  const email = normalizeEmail(input?.email);

  const pack = await store.insertGiftPack({
    email,
    code_count: GIFT_PACK_OFFER.codeCount,
    amount_cents: GIFT_PACK_OFFER.amountCents,
    currency: GIFT_PACK_OFFER.currency,
    status: 'checkout_created',
  });
  if (!pack?.id) throw new CheckoutError('Unable to start the gift pack.', 500);

  let session;
  try {
    session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: email,
      line_items: [{
        price_data: {
          currency: GIFT_PACK_OFFER.currency,
          unit_amount: GIFT_PACK_OFFER.amountCents,
          product_data: {
            name: GIFT_PACK_OFFER.name,
            description: GIFT_PACK_OFFER.description,
          },
        },
        quantity: 1,
      }],
      allow_promotion_codes: true,
      success_url: new URL('/gift-pack-success?session_id={CHECKOUT_SESSION_ID}', appUrl).toString(),
      cancel_url: new URL('/gift-compatibility-report', appUrl).toString(),
      metadata: {
        checkout_type: GIFT_PACK_OFFER.checkoutType,
        gift_pack_id: pack.id,
        code_count: String(GIFT_PACK_OFFER.codeCount),
        marketing_consent: input?.marketingConsent === true ? 'true' : 'false',
      },
    }, { idempotencyKey: `gift-pack-checkout:${pack.id}` });

    await store.updateGiftPack(pack.id, { stripe_checkout_session_id: session.id });
  } catch (error) {
    await store.updateGiftPack(pack.id, { last_error: 'Stripe checkout session creation failed.' });
    throw error;
  }

  return { giftPackId: pack.id, sessionId: session.id, url: session.url };
}

async function ensureGiftCodes(pack, store, makeCode = generateGiftCode) {
  const count = Number(pack.code_count || GIFT_PACK_OFFER.codeCount);
  let codes = await store.listGiftCodesByPack(pack.id);
  const haveSlots = new Set((codes || []).map((row) => row.slot));
  const missing = [];
  for (let slot = 1; slot <= count; slot += 1) {
    if (!haveSlots.has(slot)) missing.push({ gift_pack_id: pack.id, slot, code: makeCode() });
  }
  if (missing.length > 0) {
    await store.insertGiftCodesIfMissing(missing);
    codes = await store.listGiftCodesByPack(pack.id);
  }
  if (!codes || codes.length < count) throw new Error('Gift codes were not created.');
  return codes;
}

// Idempotent: safe for webhook retries and the success-page fallback.
async function completeGiftPack(packId, payment, dependencies) {
  const { store, sendGiftPackEmail, appUrl, makeCode } = dependencies;
  let pack = await store.findGiftPackById(packId);
  if (!pack) throw new Error('Gift pack not found.');
  if (pack.status === 'refunded') return { pack, codes: await store.listGiftCodesByPack(pack.id) };

  const firstPayment = pack.status !== 'paid';
  if (firstPayment) {
    pack = (await store.updateGiftPack(pack.id, {
      status: 'paid',
      paid_at: new Date().toISOString(),
      stripe_payment_intent_id: payment?.paymentIntentId || pack.stripe_payment_intent_id || null,
      last_error: null,
    })) || { ...pack, status: 'paid' };
  }

  const codes = await ensureGiftCodes(pack, store, makeCode);

  if (firstPayment) {
    try {
      await recordFunnelEvent({
        name: 'purchase_completed',
        properties: {
          source: payment?.source || 'stripe_webhook',
          cta_variant: 'gift_pack',
          price: pack.amount_cents || GIFT_PACK_OFFER.amountCents,
          currency: pack.currency || 'usd',
        },
      }, store);
    } catch (error) {
      console.error('gift pack funnel event failed', { packId, message: error.message });
    }
  }

  if (!pack.email_sent_at && sendGiftPackEmail) {
    try {
      const response = await sendGiftPackEmail({
        to: pack.email,
        codes: codes.map((row) => row.code),
        redeemUrl: new URL('/', appUrl || 'https://matchbybirth.com').toString(),
        idempotencyKey: `gift-pack-delivery/${pack.id}`,
      });
      await store.updateGiftPack(pack.id, {
        email_sent_at: new Date().toISOString(),
        provider_email_id: response?.id || null,
      });
    } catch (error) {
      // Codes are already stored and shown on the success page; email is retried there.
      console.error('gift pack email failed', { packId, message: error.message });
      await store.updateGiftPack(pack.id, { last_error: 'Gift pack email failed.' });
    }
  }

  return { pack, codes };
}

async function getGiftPackStatus(sessionId, dependencies) {
  const { store, stripe } = dependencies;
  const pack = await store.findGiftPackBySessionId(sessionId);
  if (!pack) return null;

  let current = pack;
  let codes = null;
  if (pack.status === 'checkout_created' && stripe?.checkout?.sessions?.retrieve) {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (
      session?.payment_status === 'paid'
      && session?.metadata?.gift_pack_id === pack.id
    ) {
      const done = await completeGiftPack(pack.id, {
        paymentIntentId: session.payment_intent || null,
        source: 'success_page',
      }, dependencies);
      current = done.pack;
      codes = done.codes;
    }
  } else if (pack.status === 'paid') {
    const done = await completeGiftPack(pack.id, null, dependencies);
    current = done.pack;
    codes = done.codes;
  }

  return {
    status: current.status,
    email: current.email,
    codes: current.status === 'paid'
      ? (codes || []).map((row) => ({ code: row.code, redeemed: Boolean(row.redeemed_at) }))
      : [],
  };
}

module.exports = {
  CODE_ALPHABET,
  GIFT_PACK_OFFER,
  completeGiftPack,
  createGiftPackCheckout,
  ensureGiftCodes,
  generateGiftCode,
  getGiftPackStatus,
  normalizeGiftCode,
};
