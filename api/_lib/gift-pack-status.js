'use strict';

const { getServerConfig, getStripeClient } = require('../backend.cjs');
const { giftPackDependencies } = require('./fulfillment.cjs');
const { getGiftPackStatus } = require('./gift-pack-service.cjs');

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  const sessionId = String(req.query?.sessionId || '');
  if (!sessionId.startsWith('cs_') || sessionId.length > 200) {
    return res.status(400).json({ ok: false, error: 'Invalid checkout session.' });
  }

  try {
    const config = getServerConfig();
    const stripe = config.stripeSecretKey ? getStripeClient(config.stripeSecretKey) : null;
    const status = await getGiftPackStatus(sessionId, { ...giftPackDependencies(), stripe });
    if (!status) return res.status(404).json({ ok: false, error: 'Gift pack not found.' });
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ ok: true, ...status });
  } catch (error) {
    console.error('gift pack status failed', { message: error.message });
    return res.status(500).json({ ok: false, error: 'Unable to check gift pack.' });
  }
};
