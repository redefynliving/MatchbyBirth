'use strict';

const crypto = require('node:crypto');
const { createSignedToken } = require('./retention-tokens.cjs');

const CHECKIN_DELAY_MS = 7 * 24 * 60 * 60 * 1000;

// Private, tokenized report page: /report/<token>. The token is the same
// signed access token stored (hashed) on the report row, so links from
// before this route existed keep working through /report?purchase=&token=.
function buildReportUrl(token, appUrl) {
  return new URL(`/report/${encodeURIComponent(token)}`, appUrl).toString();
}

function buildPartnerUrl(purchaseId, appUrl, tokenSecret) {
  const token = createSignedToken('partner', purchaseId, tokenSecret);
  return new URL(`/partner/${encodeURIComponent(token)}`, appUrl).toString();
}

function createReportAccess(purchaseId, secret) {
  if (!secret) throw new Error('Report token secret is not configured.');
  const token = crypto
    .createHmac('sha256', secret)
    .update(String(purchaseId))
    .digest('base64url');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  return { token, tokenHash };
}

function verifyReportAccess(purchaseId, token, secret) {
  if (!purchaseId || !token || !secret) return false;
  const expected = createReportAccess(purchaseId, secret).token;
  const actualBuffer = Buffer.from(String(token));
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length) return false;
  return crypto.timingSafeEqual(actualBuffer, expectedBuffer);
}

async function fulfillPurchase(purchaseId, dependencies) {
  const {
    store,
    appUrl,
    tokenSecret,
    generateReport,
    sendReportEmail,
    scheduleCheckin,
  } = dependencies;
  const purchase = await store.findPurchaseWithResult(purchaseId);
  if (!purchase) throw new Error('Purchase not found.');
  if (!purchase.result?.result_payload) throw new Error('Purchase result not found.');

  if (purchase.status === 'delivered') {
    console.log(`FULFILL SKIP: purchase ${purchaseId} already delivered`);
    return { purchaseId, status: 'delivered' };
  }

  const nextAttempt = Number(purchase.delivery_attempts || 0) + 1;
  console.log(`FULFILL START: purchase ${purchaseId} (attempt ${nextAttempt})`);
  
  await store.updatePurchase(purchaseId, {
    status: 'generating',
    delivery_attempts: nextAttempt,
    last_error: null,
  });

  try {
    const access = createReportAccess(purchaseId, tokenSecret);
    let report = await store.findReportByPurchaseId(purchaseId);

    if (!report) {
      console.log(`FULFILL GENERATING: purchase ${purchaseId} — calling report generator`);
      const reportContext = purchase.result.result_payload?.reportContext || {};
      const content = await generateReport(purchase.result.result_payload, {
        reportType: purchase.report_type || reportContext.reportType || 'standard',
        reportFocus: purchase.report_focus || reportContext.focus,
        clarityGoal: purchase.clarity_goal || reportContext.clarityGoal,
        ...(reportContext.situation ? { situation: reportContext.situation } : {}),
      });
      console.log(`FULFILL GENERATED: purchase ${purchaseId} — model: ${content.model || 'unknown'}`);
      
      report = await store.insertReport({
        purchase_id: purchaseId,
        access_token_hash: access.tokenHash,
        content,
        model: content.model || 'fallback-v3',
        promptVersion: content.promptVersion || 'structured-v1',
      });
    }

    const reportUrl = buildReportUrl(access.token, appUrl);
    const partnerUrl = buildPartnerUrl(purchaseId, appUrl, tokenSecret);

    console.log(`FULFILL EMAILING: purchase ${purchaseId} → ${purchase.email}`);
    const emailResponse = await sendReportEmail({
      to: purchase.email,
      report: report.content,
      reportUrl,
      partnerUrl,
      idempotencyKey: `report-delivery/${purchaseId}`,
    });
    console.log(`FULFILL EMAILED: purchase ${purchaseId} — email id: ${emailResponse.id || 'unknown'}`);
    
    const deliveredAt = new Date().toISOString();

    await store.updateReport(report.id, {
      provider_email_id: emailResponse.id || null,
      emailed_at: deliveredAt,
    });
    await store.updatePurchase(purchaseId, {
      status: 'delivered',
      delivered_at: deliveredAt,
      last_error: null,
    });
    await store.updateResult(purchase.result_id, { expires_at: null });

    if (scheduleCheckin) {
      try {
        await scheduleCheckin({
          purchase_id: purchaseId,
          email: purchase.email,
          report_focus: report.content?.focus
            || purchase.result.result_payload?.reportContext?.focus
            || 'full_compatibility',
          send_after: new Date(Date.parse(deliveredAt) + CHECKIN_DELAY_MS).toISOString(),
        });
      } catch (error) {
        // A missed check-in must never undo a delivered report.
        console.error(`FULFILL CHECKIN SCHEDULE FAILED: purchase ${purchaseId}`, { message: error.message });
      }
    }

    console.log(`FULFILL COMPLETE: purchase ${purchaseId} delivered at ${deliveredAt}`);

    return {
      purchaseId,
      status: 'delivered',
      reportUrl,
    };
  } catch (error) {
    console.error(`FULFILL ERROR: purchase ${purchaseId}`, {
      message: error.message,
      stack: error.stack,
    });
    await store.updatePurchase(purchaseId, {
      status: 'failed',
      delivery_attempts: nextAttempt,
      last_error: 'Report fulfillment failed.',
    });
    throw error;
  }
}

module.exports = {
  CHECKIN_DELAY_MS,
  buildPartnerUrl,
  buildReportUrl,
  createReportAccess,
  fulfillPurchase,
  verifyReportAccess,
};
