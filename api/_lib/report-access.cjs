'use strict';

const { verifyReportAccess } = require('./report-service.cjs');
const { hashAccessToken } = require('./retention-tokens.cjs');

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{20,200}$/;

// Resolves a delivered report from either link format:
//   /report/<token>                 (token only, looked up by its hash)
//   /report?purchase=<id>&token=<t> (legacy, verified by HMAC)
// Returns { purchase, report } or null.
async function resolveDeliveredReport({ purchaseId, token }, { store, tokenSecret }) {
  const rawToken = String(token || '');
  if (!TOKEN_PATTERN.test(rawToken)) return null;

  if (purchaseId) {
    if (!verifyReportAccess(String(purchaseId), rawToken, tokenSecret)) return null;
    const purchase = await store.findPurchaseWithResult(String(purchaseId));
    const report = await store.findReportByPurchaseId(String(purchaseId));
    if (!purchase || !report || purchase.status !== 'delivered') return null;
    return { purchase, report, token: rawToken };
  }

  const report = await store.findReportByAccessTokenHash(hashAccessToken(rawToken));
  const purchase = report?.purchase;
  if (!report || !purchase || purchase.status !== 'delivered') return null;
  // Defense in depth: the token must also verify against the purchase id.
  if (tokenSecret && !verifyReportAccess(purchase.id, rawToken, tokenSecret)) return null;
  return { purchase, report, token: rawToken };
}

module.exports = { resolveDeliveredReport };
