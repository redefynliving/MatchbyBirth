'use strict';

const store = require('./supabase-store.cjs');
const { getForecastByToken } = require('./forecast-service.cjs');

function createForecastHandler(dependencies = {}) {
  const forecastStore = dependencies.store || store;
  return async (req, res) => {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    }
    try {
      const found = await getForecastByToken(String(req.query?.token || ''), forecastStore);
      if (!found) return res.status(404).json({ ok: false, error: 'This forecast link is invalid.' });
      res.setHeader('Cache-Control', 'private, no-store');
      return res.status(200).json({ ok: true, ...found });
    } catch (error) {
      console.error('forecast load failed', { message: error.message });
      return res.status(500).json({ ok: false, error: 'Unable to load this forecast.' });
    }
  };
}

module.exports = createForecastHandler();
module.exports.createForecastHandler = createForecastHandler;
