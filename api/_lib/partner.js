'use strict';

const store = require('./supabase-store.cjs');
const { getPartnerTeaser } = require('./partner-service.cjs');

function createPartnerHandler(dependencies = {}) {
  const env = dependencies.env || process.env;
  const partnerStore = dependencies.store || store;
  return async (req, res) => {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    }
    try {
      const teaser = await getPartnerTeaser(String(req.query?.token || ''), {
        store: partnerStore,
        tokenSecret: env.REPORT_TOKEN_SECRET,
      });
      if (!teaser) return res.status(404).json({ ok: false, error: 'This link is invalid or has expired.' });
      res.setHeader('Cache-Control', 'private, no-store');
      return res.status(200).json({ ok: true, teaser });
    } catch (error) {
      console.error('partner teaser failed', { message: error.message });
      return res.status(500).json({ ok: false, error: 'Unable to load this link.' });
    }
  };
}

module.exports = createPartnerHandler();
module.exports.createPartnerHandler = createPartnerHandler;
