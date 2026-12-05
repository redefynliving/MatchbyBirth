'use strict';

const store = require('./supabase-store.cjs');
const { resolveDeliveredReport } = require('./report-access.cjs');
const { buildStoryCardSvg } = require('./share-card.cjs');

// 1080x1920 story card for a paid report: score plus the report headline.
// The free-result version is /api/og?share=<slug>&format=story.
function createStoryCardHandler(dependencies = {}) {
  const env = dependencies.env || process.env;
  const cardStore = dependencies.store || store;
  return async (req, res) => {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).end('Method Not Allowed');
    }
    try {
      const access = await resolveDeliveredReport(
        { token: req.query?.token || '' },
        { store: cardStore, tokenSecret: env.REPORT_TOKEN_SECRET },
      );
      if (!access) return res.status(404).end('Report not found');
      const svg = buildStoryCardSvg(access.purchase.result.result_payload, {
        line: access.report.content?.headline,
      });
      res.setHeader('Content-Type', 'image/svg+xml');
      res.setHeader('Cache-Control', 'private, max-age=300');
      return res.status(200).end(svg);
    } catch {
      return res.status(500).end('Unable to create card');
    }
  };
}

module.exports = createStoryCardHandler();
module.exports.createStoryCardHandler = createStoryCardHandler;
