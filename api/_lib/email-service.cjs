'use strict';

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const FROM_ADDRESS = 'Match by Birth <support@matchbybirth.com>';

const EMAIL_SHELL_START = `
    <div style="background:#f8f4ee;padding:40px 16px;">
      <div style="max-width:600px;margin:0 auto;background:#fffdf9;border:1px solid #e8e0d6;border-radius:20px;padding:40px;">
        <p style="font-family:Arial,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;text-align:center;color:#756b82;margin:0 0 24px;">Match by Birth</p>`;
const EMAIL_SHELL_END = `
      </div>
    </div>`;
const DISCLAIMER = '<p style="font-family:Arial,sans-serif;font-size:11px;line-height:1.5;text-align:center;color:#8b8390;margin:28px 0 0;">For entertainment and reflection only. This is not professional relationship advice.</p>';

function button(href, label, background = '#6d4ca0') {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;background:${background};color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;font-weight:600;padding:14px 22px;border-radius:10px;margin:4px;">${escapeHtml(label)}</a>`;
}

function renderReportEmail(report, reportUrl, partnerUrl = null) {
  const headline = report.headline
    ? `<p style="font-family:Arial,sans-serif;font-size:15px;font-weight:700;text-align:center;color:#6d4ca0;margin:0 0 16px;">${escapeHtml(report.headline)}</p>`
    : '';
  const nextQuestion = report.nextQuestion
    ? `<div style="border-top:1px solid #e8e0d6;margin:32px 0 0;padding-top:24px;">
        <p style="font-family:Arial,sans-serif;font-size:12px;letter-spacing:1.6px;text-transform:uppercase;color:#756b82;margin:0 0 8px;">The question this report leaves open</p>
        <p style="font-family:Georgia,serif;font-size:17px;line-height:1.6;color:#26212b;margin:0;">${escapeHtml(report.nextQuestion)}</p>
      </div>`
    : '';
  const partner = partnerUrl
    ? `<p style="font-family:Arial,sans-serif;font-size:13px;line-height:1.6;text-align:center;color:#4d4653;margin:20px 0 0;">Want them to see their side? <a href="${escapeHtml(partnerUrl)}" style="color:#6d4ca0;font-weight:600;">Send this link to your partner</a>. It shows a short preview, not your full report.</p>`
    : '';
  const sections = report.sections.map((section) => `
    <div style="margin:0 0 24px;">
      <h2 style="font-family:Arial,sans-serif;font-size:12px;letter-spacing:1.6px;text-transform:uppercase;color:#756b82;margin:0 0 8px;">${escapeHtml(section.title)}</h2>
      <p style="font-family:Georgia,serif;font-size:16px;line-height:1.75;color:#26212b;margin:0;">${escapeHtml(section.body)}</p>
    </div>
  `).join('');

  return `
    <div style="background:#f8f4ee;padding:40px 16px;">
      <div style="max-width:600px;margin:0 auto;background:#fffdf9;border:1px solid #e8e0d6;border-radius:20px;padding:40px;">
        <p style="font-family:Arial,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;text-align:center;color:#756b82;margin:0 0 24px;">Match by Birth</p>
        <h1 style="font-family:Georgia,serif;font-size:34px;font-weight:500;text-align:center;color:#26212b;margin:0 0 16px;">${escapeHtml(report.title)}</h1>
        ${headline}
        <p style="font-family:Georgia,serif;font-size:17px;line-height:1.75;color:#4d4653;margin:0 0 32px;">${escapeHtml(report.overview)}</p>
        ${sections}
        <p style="font-family:Georgia,serif;font-size:16px;line-height:1.75;font-style:italic;color:#4d4653;margin:32px 0;">${escapeHtml(report.closing)}</p>
        ${nextQuestion}
        <div style="text-align:center;margin-top:32px;">
          <a href="${escapeHtml(reportUrl)}" style="display:inline-block;background:#6d4ca0;color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;font-weight:600;padding:14px 22px;border-radius:10px;">Open your private report</a>
          <p style="font-family:Arial,sans-serif;font-size:12px;line-height:1.6;color:#756b82;margin:12px 0 0;">Save this email. The link is your private page for this pair, so you can come back to the report any time.</p>
        </div>
        ${partner}
        <p style="font-family:Arial,sans-serif;font-size:11px;line-height:1.5;text-align:center;color:#8b8390;margin:28px 0 0;">For entertainment and reflection only. This is not professional relationship advice.</p>
      </div>
    </div>
  `;
}

function renderWelcomeEmail(unsubscribeUrl) {
  return `
    <div style="background:#f8f4ee;padding:40px 16px;">
      <div style="max-width:600px;margin:0 auto;background:#fffdf9;border:1px solid #e8e0d6;border-radius:20px;padding:40px;">
        <p style="font-family:Arial,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;text-align:center;color:#756b82;margin:0 0 24px;">Match by Birth</p>
        <h1 style="font-family:Georgia,serif;font-size:34px;font-weight:500;text-align:center;color:#26212b;margin:0 0 16px;">You are on the list</h1>
        <p style="font-family:Georgia,serif;font-size:17px;line-height:1.75;color:#4d4653;margin:0 0 24px;">We will send weekly compatibility insights, thoughtful relationship prompts, and product updates. No account is required.</p>
        <div style="text-align:center;margin-top:32px;">
          <a href="https://matchbybirth.com" style="display:inline-block;background:#6d4ca0;color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;font-weight:600;padding:14px 22px;border-radius:10px;">Explore Match by Birth</a>
        </div>
        <p style="font-family:Arial,sans-serif;font-size:11px;line-height:1.6;text-align:center;color:#8b8390;margin:28px 0 0;">You opted in to occasional Match by Birth updates. <a href="${escapeHtml(unsubscribeUrl)}" style="color:#6d4ca0;">Unsubscribe</a> at any time.</p>
      </div>
    </div>
  `;
}

function renderCheckinEmail({ names, answerUrls, focus }) {
  const planLabel = focus === 'life_path' ? 'the first week of your thirty-day test' : 'the 7-day plan';
  return `${EMAIL_SHELL_START}
        <h1 style="font-family:Georgia,serif;font-size:30px;font-weight:500;text-align:center;color:#26212b;margin:0 0 16px;">How did ${escapeHtml(planLabel)} go?</h1>
        <p style="font-family:Georgia,serif;font-size:17px;line-height:1.75;color:#4d4653;margin:0 0 24px;text-align:center;">It has been a week since the report for ${escapeHtml(names)}. Tap the answer that fits. You will get a short, free follow-up based on it.</p>
        <div style="text-align:center;margin:24px 0;">
          ${button(answerUrls.helped, 'It helped')}
          ${button(answerUrls.mixed, 'Mixed results', '#7a5b9e')}
          ${button(answerUrls.harder, 'It got harder', '#73566f')}
        </div>
        <p style="font-family:Arial,sans-serif;font-size:12px;line-height:1.6;text-align:center;color:#8b8390;margin:16px 0 0;">This is the only check-in we send for this report.</p>
        ${DISCLAIMER}${EMAIL_SHELL_END}`;
}

function renderForecastEmail(forecast, forecastUrl, unsubscribeUrl) {
  const moments = (forecast.moments || []).map((moment) => `
    <div style="margin:0 0 20px;">
      <h2 style="font-family:Arial,sans-serif;font-size:12px;letter-spacing:1.6px;text-transform:uppercase;color:#756b82;margin:0 0 6px;">${escapeHtml(moment.when)} · ${escapeHtml(moment.title)}</h2>
      <p style="font-family:Georgia,serif;font-size:16px;line-height:1.7;color:#26212b;margin:0;">${escapeHtml(moment.body)}</p>
    </div>`).join('');
  const unsubscribe = unsubscribeUrl
    ? `<p style="font-family:Arial,sans-serif;font-size:11px;line-height:1.6;text-align:center;color:#8b8390;margin:16px 0 0;">You get this as part of your Match by Birth membership. <a href="${escapeHtml(unsubscribeUrl)}" style="color:#6d4ca0;">Unsubscribe from emails</a>. To cancel the membership, contact us at <a href="https://matchbybirth.com/contact" style="color:#6d4ca0;">matchbybirth.com/contact</a>.</p>`
    : '';
  return `${EMAIL_SHELL_START}
        <p style="font-family:Arial,sans-serif;font-size:12px;letter-spacing:1.6px;text-transform:uppercase;text-align:center;color:#6d4ca0;margin:0 0 8px;">${escapeHtml(forecast.monthLabel)} forecast</p>
        <h1 style="font-family:Georgia,serif;font-size:30px;font-weight:500;text-align:center;color:#26212b;margin:0 0 12px;">${escapeHtml(forecast.title)}</h1>
        <p style="font-family:Arial,sans-serif;font-size:15px;font-weight:700;text-align:center;color:#6d4ca0;margin:0 0 20px;">${escapeHtml(forecast.headline)}</p>
        <p style="font-family:Georgia,serif;font-size:17px;line-height:1.75;color:#4d4653;margin:0 0 28px;">${escapeHtml(forecast.overview)}</p>
        ${moments}
        <p style="font-family:Georgia,serif;font-size:16px;line-height:1.7;color:#26212b;margin:24px 0 0;"><strong>Try this month:</strong> ${escapeHtml(forecast.tryThis)}</p>
        <div style="text-align:center;margin-top:28px;">${button(forecastUrl, 'Open this month on the web')}</div>
        ${DISCLAIMER}${unsubscribe}${EMAIL_SHELL_END}`;
}

async function sendEmail(payload, options = {}) {
  const apiKey = options.apiKey ?? process.env.RESEND_API_KEY;
  const fetchImpl = options.fetchImpl || fetch;
  if (!apiKey) throw new Error('Email service is not configured.');

  const response = await fetchImpl('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': payload.idempotencyKey,
    },
    body: JSON.stringify({
      from: FROM_ADDRESS,
      to: [payload.to],
      subject: payload.subject,
      html: payload.html,
    }),
  });

  if (!response.ok) {
    throw new Error(`Email provider failed with status ${response.status}.`);
  }

  return response.json();
}

function sendCheckinEmail(input, options = {}) {
  return sendEmail({
    to: input.to,
    idempotencyKey: input.idempotencyKey,
    subject: input.focus === 'life_path'
      ? 'One week in: how is your thirty-day test going?'
      : 'How did the 7-day plan go?',
    html: renderCheckinEmail(input),
  }, options);
}

function sendForecastEmail(input, options = {}) {
  return sendEmail({
    to: input.to,
    idempotencyKey: input.idempotencyKey,
    subject: `${input.forecast.monthLabel}: what's coming for ${String(input.forecast.title).slice(0, 80)}`,
    html: renderForecastEmail(input.forecast, input.forecastUrl, input.unsubscribeUrl),
  }, options);
}

async function sendReportEmail(input, options = {}) {
  const apiKey = options.apiKey ?? process.env.RESEND_API_KEY;
  const fetchImpl = options.fetchImpl || fetch;
  if (!apiKey) throw new Error('Email service is not configured.');

  const response = await fetchImpl('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': input.idempotencyKey,
    },
    body: JSON.stringify({
      from: 'Match by Birth <support@matchbybirth.com>',
      to: [input.to],
      subject: `Your Match by Birth report — ${String(input.report.title).slice(0, 120)}`,
      html: renderReportEmail(input.report, input.reportUrl, input.partnerUrl),
    }),
  });

  if (!response.ok) {
    throw new Error(`Email provider failed with status ${response.status}.`);
  }

  return response.json();
}

async function sendWelcomeEmail(input, options = {}) {
  const apiKey = options.apiKey ?? process.env.RESEND_API_KEY;
  const fetchImpl = options.fetchImpl || fetch;
  if (!apiKey) throw new Error('Email service is not configured.');

  const response = await fetchImpl('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': input.idempotencyKey,
    },
    body: JSON.stringify({
      from: 'Match by Birth <support@matchbybirth.com>',
      to: [input.to],
      subject: 'Welcome to Match by Birth',
      html: renderWelcomeEmail(input.unsubscribeUrl),
    }),
  });

  if (!response.ok) {
    throw new Error(`Email provider failed with status ${response.status}.`);
  }

  return response.json();
}

module.exports = {
  escapeHtml,
  renderCheckinEmail,
  renderForecastEmail,
  renderReportEmail,
  renderWelcomeEmail,
  sendCheckinEmail,
  sendEmail,
  sendForecastEmail,
  sendReportEmail,
  sendWelcomeEmail,
};
