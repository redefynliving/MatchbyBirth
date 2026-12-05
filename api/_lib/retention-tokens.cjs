'use strict';

const crypto = require('node:crypto');

// Stateless signed links for retention features. A token carries the record
// id it grants access to, plus an HMAC scoped to one purpose, so a partner
// link cannot be replayed as a check-in answer or a ladder discount.
const TOKEN_KINDS = new Set(['partner', 'checkin', 'ladder']);
const ID_PATTERN = /^[A-Za-z0-9-]{1,80}$/;

function sign(kind, id, secret) {
  return crypto
    .createHmac('sha256', secret)
    .update(`${kind}:${id}`)
    .digest('base64url');
}

function createSignedToken(kind, id, secret) {
  if (!TOKEN_KINDS.has(kind)) throw new TypeError('Unknown token kind.');
  if (!secret) throw new Error('Token secret is not configured.');
  const value = String(id || '');
  if (!ID_PATTERN.test(value)) throw new TypeError('Invalid token id.');
  return `${value}.${sign(kind, value, secret)}`;
}

function verifySignedToken(kind, token, secret) {
  if (!TOKEN_KINDS.has(kind) || !token || !secret) return null;
  const raw = String(token);
  const separator = raw.lastIndexOf('.');
  if (separator <= 0) return null;
  const id = raw.slice(0, separator);
  const signature = raw.slice(separator + 1);
  if (!ID_PATTERN.test(id)) return null;
  const expected = Buffer.from(sign(kind, id, secret));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length) return null;
  return crypto.timingSafeEqual(actual, expected) ? id : null;
}

function hashAccessToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function createRandomAccessToken() {
  const token = crypto.randomBytes(32).toString('base64url');
  return { token, tokenHash: hashAccessToken(token) };
}

module.exports = {
  createRandomAccessToken,
  createSignedToken,
  hashAccessToken,
  verifySignedToken,
};
