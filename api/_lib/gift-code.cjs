'use strict';

const crypto = require('node:crypto');

// No 0/O/1/I/L so codes survive being read aloud or copied by hand.
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function generateGiftCode(randomBytes = crypto.randomBytes) {
  const bytes = randomBytes(8);
  let body = '';
  for (let index = 0; index < 8; index += 1) {
    body += CODE_ALPHABET[bytes[index] % CODE_ALPHABET.length];
  }
  return `MBB-${body.slice(0, 4)}-${body.slice(4)}`;
}

function normalizeGiftCode(value) {
  const compact = String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const body = compact.startsWith('MBB') ? compact.slice(3) : compact;
  if (body.length !== 8 || [...body].some((character) => !CODE_ALPHABET.includes(character))) {
    return null;
  }
  return `MBB-${body.slice(0, 4)}-${body.slice(4)}`;
}

module.exports = { CODE_ALPHABET, generateGiftCode, normalizeGiftCode };
