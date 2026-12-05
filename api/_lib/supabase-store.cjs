'use strict';

class StoreError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'StoreError';
    this.statusCode = statusCode;
  }
}

function isConfigured() {
  return Boolean(
    String(process.env.SUPABASE_URL || '').trim()
    && String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
  );
}

function getConfig() {
  const url = String(process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new StoreError('Database is not configured.');
  }

  return { url, serviceKey };
}

async function request(path, options = {}) {
  const { url, serviceKey } = getConfig();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const requestId = response.headers.get('x-request-id');
    console.error('Supabase request failed', {
      status: response.status,
      requestId,
      resource: path.split('?')[0],
    });
    throw new StoreError('Database request failed.');
  }

  if (response.status === 204) return null;
  return response.json();
}

async function insertResult(record) {
  const rows = await request('results', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(record),
  });
  return rows[0];
}

async function insertFunnelEvent(record) {
  const rows = await request('funnel_events', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(record),
  });
  return rows[0] || null;
}

async function listFunnelEventsSince(sinceIso, limit = 5000) {
  const query = new URLSearchParams({
    select: 'event_name,properties,session_id,share_id,score_band,relationship_type,source,placement,cta_label,created_at',
    created_at: `gte.${sinceIso}`,
    order: 'created_at.asc',
    limit: String(limit),
  });
  return request(`funnel_events?${query.toString()}`);
}

async function findResultBySlug(shareSlug) {
  const query = new URLSearchParams({
    select: 'id,share_slug,result_payload,created_at,expires_at',
    share_slug: `eq.${shareSlug}`,
    limit: '1',
  });
  const rows = await request(`results?${query.toString()}`);
  return rows[0] || null;
}

async function findResultById(resultId) {
  const query = new URLSearchParams({
    select: 'id,share_slug,mode,relationship_type,result_payload,created_at,expires_at',
    id: `eq.${resultId}`,
    limit: '1',
  });
  const rows = await request(`results?${query.toString()}`);
  return rows[0] || null;
}

async function insertPurchase(record) {
  const rows = await request('purchases', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(record),
  });
  return rows[0];
}

async function updatePurchase(purchaseId, values) {
  const query = new URLSearchParams({ id: `eq.${purchaseId}` });
  const rows = await request(`purchases?${query.toString()}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      ...values,
      updated_at: values.updated_at || new Date().toISOString(),
    }),
  });
  return rows[0] || null;
}

async function upsertSubscriber(record) {
  const rows = await request('email_subscribers?on_conflict=email', {
    method: 'POST',
    headers: {
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify(record),
  });
  return rows[0] || null;
}

async function updateSubscriberByEmail(email, values) {
  const query = new URLSearchParams({ email: `eq.${email}` });
  const rows = await request(`email_subscribers?${query.toString()}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(values),
  });
  return rows[0] || null;
}

async function findPurchaseWithResult(purchaseId) {
  const query = new URLSearchParams({
    select: '*,result:results(id,result_payload)',
    id: `eq.${purchaseId}`,
    limit: '1',
  });
  const rows = await request(`purchases?${query.toString()}`);
  return rows[0] || null;
}

async function findPurchaseBySessionId(sessionId) {
  const query = new URLSearchParams({
    select: 'id,status,delivery_attempts,last_error',
    stripe_checkout_session_id: `eq.${sessionId}`,
    limit: '1',
  });
  const rows = await request(`purchases?${query.toString()}`);
  return rows[0] || null;
}

async function findPurchaseByPaymentIntent(paymentIntentId) {
  if (!paymentIntentId) return null;
  const query = new URLSearchParams({
    select: 'id,status',
    stripe_payment_intent_id: `eq.${paymentIntentId}`,
    limit: '1',
  });
  const rows = await request(`purchases?${query.toString()}`);
  return rows[0] || null;
}

async function findReportByPurchaseId(purchaseId) {
  const query = new URLSearchParams({
    select: 'id,purchase_id,access_token_hash,content,model,prompt_version,provider_email_id,created_at,emailed_at',
    purchase_id: `eq.${purchaseId}`,
    limit: '1',
  });
  const rows = await request(`reports?${query.toString()}`);
  return rows[0] || null;
}

async function insertReport(record) {
  const rows = await request('reports', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(record),
  });
  return rows[0];
}

async function updateReport(reportId, values) {
  const query = new URLSearchParams({ id: `eq.${reportId}` });
  const rows = await request(`reports?${query.toString()}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(values),
  });
  return rows[0] || null;
}

async function updateResult(resultId, values) {
  const query = new URLSearchParams({ id: `eq.${resultId}` });
  const rows = await request(`results?${query.toString()}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(values),
  });
  return rows[0] || null;
}

async function claimWebhookEvent(stripeEventId, eventType) {
  const rows = await request('webhook_events?on_conflict=stripe_event_id', {
    method: 'POST',
    headers: {
      Prefer: 'resolution=ignore-duplicates,return=representation',
    },
    body: JSON.stringify({
      stripe_event_id: stripeEventId,
      event_type: eventType,
      status: 'processing',
    }),
  });
  return rows.length > 0;
}

async function completeWebhookEvent(stripeEventId, values) {
  const query = new URLSearchParams({ stripe_event_id: `eq.${stripeEventId}` });
  const rows = await request(`webhook_events?${query.toString()}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(values),
  });
  return rows[0] || null;
}

async function listRetryablePurchases(limit = 10) {
  const query = new URLSearchParams({
    select: 'id',
    or: '(status.eq.paid,status.eq.failed)',
    delivery_attempts: 'lt.5',
    order: 'updated_at.asc',
    limit: String(limit),
  });
  return request(`purchases?${query.toString()}`);
}

async function listActiveSubscribers() {
  const query = new URLSearchParams({
    select: 'email,consented_at,result_id',
    unsubscribed_at: 'is.null',
    order: 'consented_at.desc',
  });
  return request(`email_subscribers?${query.toString()}`);
}

async function findReportByAccessTokenHash(tokenHash) {
  const query = new URLSearchParams({
    select: 'id,purchase_id,content,created_at,emailed_at,purchase:purchases(id,status,email,result_id,delivered_at,result:results(id,result_payload))',
    access_token_hash: `eq.${tokenHash}`,
    limit: '1',
  });
  const rows = await request(`reports?${query.toString()}`);
  return rows[0] || null;
}

async function insertCheckin(record) {
  const rows = await request('report_checkins?on_conflict=purchase_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=ignore-duplicates,return=representation' },
    body: JSON.stringify(record),
  });
  return rows[0] || null;
}

async function listDueCheckins(nowIso, limit = 25) {
  const query = new URLSearchParams({
    select: 'id,purchase_id,email,report_focus,send_after,attempts,purchase:purchases(id,status)',
    status: 'eq.scheduled',
    send_after: `lte.${nowIso}`,
    order: 'send_after.asc',
    limit: String(limit),
  });
  return request(`report_checkins?${query.toString()}`);
}

async function findCheckinById(checkinId) {
  const query = new URLSearchParams({
    select: 'id,purchase_id,email,report_focus,status,answer,answered_at,purchase:purchases(id,status,result_id)',
    id: `eq.${checkinId}`,
    limit: '1',
  });
  const rows = await request(`report_checkins?${query.toString()}`);
  return rows[0] || null;
}

async function updateCheckin(checkinId, values) {
  const query = new URLSearchParams({ id: `eq.${checkinId}` });
  const rows = await request(`report_checkins?${query.toString()}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(values),
  });
  return rows[0] || null;
}

async function listActiveMembers(limit = 200) {
  const query = new URLSearchParams({
    select: 'email,result_id,membership_started_at',
    membership_status: 'eq.active',
    unsubscribed_at: 'is.null',
    result_id: 'not.is.null',
    order: 'membership_started_at.asc.nullsfirst',
    limit: String(limit),
  });
  return request(`email_subscribers?${query.toString()}`);
}

async function findForecast(email, month) {
  const query = new URLSearchParams({
    select: 'id,email,month,emailed_at',
    email: `eq.${email}`,
    month: `eq.${month}`,
    limit: '1',
  });
  const rows = await request(`pair_forecasts?${query.toString()}`);
  return rows[0] || null;
}

async function insertForecast(record) {
  const rows = await request('pair_forecasts', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(record),
  });
  return rows[0];
}

async function updateForecast(forecastId, values) {
  const query = new URLSearchParams({ id: `eq.${forecastId}` });
  const rows = await request(`pair_forecasts?${query.toString()}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(values),
  });
  return rows[0] || null;
}

async function findForecastByAccessTokenHash(tokenHash) {
  const query = new URLSearchParams({
    select: 'id,email,month,content,result_id,created_at',
    access_token_hash: `eq.${tokenHash}`,
    limit: '1',
  });
  const rows = await request(`pair_forecasts?${query.toString()}`);
  return rows[0] || null;
}

module.exports = {
  StoreError,
  claimWebhookEvent,
  completeWebhookEvent,
  findPurchaseByPaymentIntent,
  findPurchaseBySessionId,
  findCheckinById,
  findForecast,
  findForecastByAccessTokenHash,
  findPurchaseWithResult,
  findReportByAccessTokenHash,
  findReportByPurchaseId,
  findResultById,
  findResultBySlug,
  isConfigured,
  insertCheckin,
  insertForecast,
  insertReport,
  insertFunnelEvent,
  insertResult,
  insertPurchase,
  listFunnelEventsSince,
  listRetryablePurchases,
  listActiveMembers,
  listActiveSubscribers,
  listDueCheckins,
  request,
  updateCheckin,
  updateForecast,
  updateReport,
  updateResult,
  updatePurchase,
  updateSubscriberByEmail,
  upsertSubscriber,
};
