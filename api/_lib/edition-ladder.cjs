'use strict';

const { normalizeReportFocus } = require('../../shared/report-evidence.cjs');
const { createSignedToken } = require('./retention-tokens.cjs');

const STANDARD_PRICE_CENTS = 999;

const EDITION_LABELS = {
  crush: 'Crush Compatibility Report',
  full_compatibility: 'Full Compatibility Report',
  moon_sign: 'Moon Sign Match Report',
  life_path: 'Life Path Compatibility Report',
};

const EDITION_PITCHES = {
  full_compatibility: 'The fight you\'ll keep having, how your conversations cross, and how to repair a rough moment.',
  moon_sign: 'What each of you needs to feel cared for, the misread waiting to happen, and words for reassurance.',
  life_path: 'How you make decisions, who does the real work, and a thirty-day test for long-term fit.',
};

// After Crush, offer Full. After Full, offer Moon Sign or Life Path.
// Moon Sign and Life Path point at each other so every report has a next step.
const EDITION_LADDER = {
  crush: ['full_compatibility'],
  full_compatibility: ['moon_sign', 'life_path'],
  moon_sign: ['life_path'],
  life_path: ['moon_sign'],
};

function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

// Optional discounted price for the Crush -> Full step.
// TODO(ladder-coupon): checkout has no programmatic coupon support yet
// (only allow_promotion_codes). When it does, replace this separate price
// with a Stripe coupon applied through `discounts`.
function getLadderPricing(env = process.env) {
  const priceId = String(env.STRIPE_LADDER_FULL_PRICE_ID || '').trim();
  const amountCents = Number.parseInt(String(env.STRIPE_LADDER_FULL_AMOUNT_CENTS || ''), 10);
  const valid = priceId.startsWith('price_')
    && Number.isInteger(amountCents)
    && amountCents > 0
    && amountCents < STANDARD_PRICE_CENTS;
  return {
    crushToFull: valid ? { priceId, amountCents } : null,
  };
}

function getLadderDiscount(fromFocus, toFocus, pricing) {
  if (fromFocus === 'crush' && toFocus === 'full_compatibility') {
    return pricing?.crushToFull || null;
  }
  return null;
}

function isLadderStep(fromFocus, toFocus) {
  return (EDITION_LADDER[normalizeReportFocus(fromFocus)] || []).includes(toFocus);
}

// Public offer shape. Never includes the Stripe price id.
function getNextEditionOffers(fromFocusValue, options = {}) {
  const fromFocus = normalizeReportFocus(fromFocusValue);
  const pricing = options.pricing || getLadderPricing(options.env);
  const ladderToken = options.purchaseId && options.tokenSecret
    ? createSignedToken('ladder', options.purchaseId, options.tokenSecret)
    : null;
  return (EDITION_LADDER[fromFocus] || []).map((focus) => {
    const discount = getLadderDiscount(fromFocus, focus, pricing);
    const amountCents = discount ? discount.amountCents : STANDARD_PRICE_CENTS;
    return {
      focus,
      label: EDITION_LABELS[focus],
      pitch: EDITION_PITCHES[focus],
      amountCents,
      priceLabel: formatPrice(amountCents),
      regularPriceLabel: formatPrice(STANDARD_PRICE_CENTS),
      discounted: Boolean(discount),
      ...(ladderToken ? { ladderToken } : {}),
    };
  });
}

module.exports = {
  EDITION_LABELS,
  EDITION_LADDER,
  STANDARD_PRICE_CENTS,
  formatPrice,
  getLadderDiscount,
  getLadderPricing,
  getNextEditionOffers,
  isLadderStep,
};
