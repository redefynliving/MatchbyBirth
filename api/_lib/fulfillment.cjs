'use strict';

const store = require('./supabase-store.cjs');
const { sendReportEmail, sendGiftPackEmail } = require('./email-service.cjs');
const { completeGiftPack } = require('./gift-pack-service.cjs');
const { generateStructuredReport } = require('./report-generator.cjs');
const { fulfillPurchase } = require('./report-service.cjs');

function fulfillConfiguredPurchase(purchaseId) {
  return fulfillPurchase(purchaseId, {
    store,
    appUrl: process.env.APP_URL,
    tokenSecret: process.env.REPORT_TOKEN_SECRET,
    generateReport: generateStructuredReport,
    sendReportEmail,
  });
}

function giftPackDependencies() {
  return { store, sendGiftPackEmail, appUrl: process.env.APP_URL };
}

function completeConfiguredGiftPack(packId, payment) {
  return completeGiftPack(packId, payment, giftPackDependencies());
}

module.exports = { completeConfiguredGiftPack, fulfillConfiguredPurchase, giftPackDependencies };
