'use strict';

const store = require('./supabase-store.cjs');
const { sendCheckinEmail, sendForecastEmail } = require('./email-service.cjs');
const { sendDueCheckins } = require('./checkin-service.cjs');
const { runMonthlyForecasts } = require('./forecast-service.cjs');

function positiveInt(value, fallback) {
  const parsed = Number.parseInt(String(value || ''), 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

// Daily Vercel cron. Sends due day-7 check-ins, then this month's forecast to
// any member who has not had one yet. Emails stay off until the owner sets
// RETENTION_EMAILS_ENABLED=true after applying the Supabase migration.
function createRetentionJobsHandler(dependencies = {}) {
  const env = dependencies.env || process.env;
  return async (req, res) => {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    }
    if (!env.CRON_SECRET || req.headers.authorization !== `Bearer ${env.CRON_SECRET}`) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }
    if (String(env.RETENTION_EMAILS_ENABLED || '').trim().toLowerCase() !== 'true') {
      return res.status(200).json({ ok: true, skipped: 'RETENTION_EMAILS_ENABLED is not true' });
    }

    const shared = {
      store: dependencies.store || store,
      appUrl: env.APP_URL,
      tokenSecret: env.REPORT_TOKEN_SECRET,
    };
    const output = { ok: true };
    try {
      output.checkins = await sendDueCheckins({
        ...shared,
        sendCheckinEmail: dependencies.sendCheckinEmail || sendCheckinEmail,
        limit: positiveInt(env.RETENTION_CHECKIN_BATCH, 25),
      });
    } catch (error) {
      console.error('check-in job failed', { message: error.message });
      output.ok = false;
      output.checkins = { error: 'failed' };
    }
    try {
      output.forecasts = await runMonthlyForecasts({
        ...shared,
        sendForecastEmail: dependencies.sendForecastEmail || sendForecastEmail,
        ...(dependencies.generateForecast ? { generateForecast: dependencies.generateForecast } : {}),
        limit: positiveInt(env.RETENTION_FORECAST_BATCH, 10),
      });
    } catch (error) {
      console.error('forecast job failed', { message: error.message });
      output.ok = false;
      output.forecasts = { error: 'failed' };
    }
    return res.status(output.ok ? 200 : 500).json(output);
  };
}

module.exports = createRetentionJobsHandler();
module.exports.createRetentionJobsHandler = createRetentionJobsHandler;
