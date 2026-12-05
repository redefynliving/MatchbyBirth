'use strict';

const store = require('./supabase-store.cjs');
const { resolveDeliveredReport } = require('./report-access.cjs');
const { getNextEditionOffers } = require('./edition-ladder.cjs');
const { buildPartnerUrl, buildReportUrl } = require('./report-service.cjs');

const MEMBERSHIP_PRICE_LABEL = '$9.99/month';

function createReportHandler(dependencies = {}) {
  const env = dependencies.env || process.env;
  const reportStore = dependencies.store || store;
  return async (req, res) => {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    }

    const tokenSecret = env.REPORT_TOKEN_SECRET;
    const appUrl = env.APP_URL || 'https://matchbybirth.com';
    try {
      const access = await resolveDeliveredReport({
        purchaseId: req.query?.purchase || '',
        token: req.query?.token || '',
      }, { store: reportStore, tokenSecret });
      if (!access) {
        return res.status(404).json({ ok: false, error: 'This report link is invalid or the report is not ready.' });
      }

      const { purchase, report, token } = access;
      const content = report.content || {};
      const focus = content.focus || purchase.result?.result_payload?.reportContext?.focus;
      res.setHeader('Cache-Control', 'private, no-store');
      return res.status(200).json({
        ok: true,
        report: content,
        result: purchase.result.result_payload,
        deliveredAt: purchase.delivered_at,
        resultId: purchase.result_id || purchase.result?.id || null,
        email: purchase.email,
        links: {
          reportUrl: buildReportUrl(token, appUrl),
          partnerUrl: buildPartnerUrl(purchase.id, appUrl, tokenSecret),
          storyCardUrl: `/api/story-card?token=${encodeURIComponent(token)}`,
        },
        nextOffers: getNextEditionOffers(focus, {
          purchaseId: purchase.id,
          tokenSecret,
          env,
        }),
        membership: {
          available: Boolean(String(env.STRIPE_SUBSCRIPTION_PRICE_ID || '').trim()),
          priceLabel: MEMBERSHIP_PRICE_LABEL,
        },
      });
    } catch (error) {
      console.error('report retrieval failed', { message: error.message });
      return res.status(500).json({ ok: false, error: 'Unable to load report.' });
    }
  };
}

module.exports = createReportHandler();
module.exports.createReportHandler = createReportHandler;
