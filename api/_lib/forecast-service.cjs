'use strict';

const crypto = require('node:crypto');
const { generateMonthlyForecast, monthKey } = require('./forecast-generator.cjs');
const { createRandomAccessToken, hashAccessToken } = require('./retention-tokens.cjs');
const { createUnsubscribeToken } = require('./subscription-service.cjs');

function buildForecastUrl(token, appUrl) {
  return new URL(`/forecast/${encodeURIComponent(token)}`, appUrl).toString();
}

function buildUnsubscribeUrl(email, appUrl, tokenSecret) {
  const url = new URL('/unsubscribe', appUrl);
  url.searchParams.set('email', email);
  url.searchParams.set('token', createUnsubscribeToken(email, tokenSecret));
  return url.toString();
}

function emailKey(email) {
  return crypto.createHash('sha256').update(String(email)).digest('hex').slice(0, 24);
}

// Sends each active member this month's forecast once. Runs daily, so a new
// member gets their first forecast the day after joining, then one a month.
async function runMonthlyForecasts(dependencies) {
  const {
    store,
    appUrl,
    tokenSecret,
    sendForecastEmail,
    generateForecast = generateMonthlyForecast,
    now = () => new Date(),
    limit = 10,
  } = dependencies;
  if (!appUrl || !tokenSecret) throw new Error('Forecasts are not configured.');

  const month = monthKey(now());
  const members = await store.listActiveMembers();
  const summary = { month, sent: 0, skipped: 0, failed: 0 };
  let processed = 0;

  for (const member of members || []) {
    if (processed >= limit) break;
    const existing = await store.findForecast(member.email, month);
    if (existing?.emailed_at) {
      summary.skipped += 1;
      continue;
    }
    processed += 1;
    try {
      const result = await store.findResultById(member.result_id);
      if (result?.mode !== 'pair' || !result?.result_payload) {
        summary.skipped += 1;
        continue;
      }
      // A forecast row that exists but was never emailed is regenerated with a
      // fresh token, because the original token is only known at creation.
      const access = createRandomAccessToken();
      let forecastRow;
      const content = await generateForecast(result.result_payload, { month });
      if (existing) {
        forecastRow = await store.updateForecast(existing.id, {
          access_token_hash: access.tokenHash,
          content,
          model: content.model,
          prompt_version: content.promptVersion,
        });
      } else {
        forecastRow = await store.insertForecast({
          email: member.email,
          result_id: member.result_id,
          month,
          access_token_hash: access.tokenHash,
          content,
          model: content.model,
          prompt_version: content.promptVersion,
        });
      }
      const response = await sendForecastEmail({
        to: member.email,
        forecast: content,
        forecastUrl: buildForecastUrl(access.token, appUrl),
        unsubscribeUrl: buildUnsubscribeUrl(member.email, appUrl, tokenSecret),
        idempotencyKey: `pair-forecast/${month}/${emailKey(member.email)}`,
      });
      await store.updateForecast(forecastRow.id, {
        emailed_at: now().toISOString(),
        provider_email_id: response?.id || null,
      });
      summary.sent += 1;
    } catch (error) {
      console.error('forecast delivery failed', { month, message: error.message });
      summary.failed += 1;
    }
  }

  return summary;
}

async function getForecastByToken(token, store) {
  if (!token || String(token).length > 200) return null;
  const forecast = await store.findForecastByAccessTokenHash(hashAccessToken(token));
  if (!forecast) return null;
  return { month: forecast.month, forecast: forecast.content };
}

module.exports = {
  buildForecastUrl,
  getForecastByToken,
  runMonthlyForecasts,
};
