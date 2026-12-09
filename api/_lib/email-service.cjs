'use strict';

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderGiftBlock(gift) {
  if (!gift?.recipientName) return '';
  const from = gift.fromName ? ` from ${escapeHtml(gift.fromName)}` : '';
  const note = gift.note
    ? `<p style="font-family:Georgia,serif;font-size:16px;line-height:1.7;font-style:italic;color:#26212b;margin:12px 0 0;">&ldquo;${escapeHtml(gift.note)}&rdquo;</p>`
    : '';
  return `
        <div style="border:1px dashed #b9a6d6;border-radius:14px;padding:18px 20px;margin:0 0 28px;background:#faf6ff;">
          <p style="font-family:Arial,sans-serif;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#6d4ca0;margin:0;">A gift for ${escapeHtml(gift.recipientName)}${from}</p>
          ${note}
          <p style="font-family:Arial,sans-serif;font-size:13px;line-height:1.6;color:#4d4653;margin:12px 0 0;">To give it: forward this email to ${escapeHtml(gift.recipientName)}, or send them the private link below. The gift note shows at the top of the report page too.</p>
        </div>`;
}

function renderReportEmail(report, reportUrl, gift = null) {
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
        ${renderGiftBlock(gift)}
        <h1 style="font-family:Georgia,serif;font-size:34px;font-weight:500;text-align:center;color:#26212b;margin:0 0 16px;">${escapeHtml(report.title)}</h1>
        <p style="font-family:Georgia,serif;font-size:17px;line-height:1.75;color:#4d4653;margin:0 0 32px;">${escapeHtml(report.overview)}</p>
        ${sections}
        <p style="font-family:Georgia,serif;font-size:16px;line-height:1.75;font-style:italic;color:#4d4653;margin:32px 0;">${escapeHtml(report.closing)}</p>
        <div style="text-align:center;margin-top:32px;">
          <a href="${escapeHtml(reportUrl)}" style="display:inline-block;background:#6d4ca0;color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;font-weight:600;padding:14px 22px;border-radius:10px;">Open your private report</a>
        </div>
        <p style="font-family:Arial,sans-serif;font-size:11px;line-height:1.5;text-align:center;color:#8b8390;margin:28px 0 0;">For entertainment and reflection only. This is not professional relationship advice.</p>
      </div>
    </div>
  `;
}

function renderGiftPackEmail(codes, redeemUrl) {
  const codeRows = codes.map((code, index) => `
          <tr>
            <td style="font-family:Arial,sans-serif;font-size:13px;color:#756b82;padding:10px 0;border-bottom:1px solid #eee5f5;">Code ${index + 1}</td>
            <td style="font-family:'Courier New',monospace;font-size:20px;letter-spacing:2px;font-weight:700;color:#26212b;text-align:right;padding:10px 0;border-bottom:1px solid #eee5f5;">${escapeHtml(code)}</td>
          </tr>`).join('');
  return `
    <div style="background:#f8f4ee;padding:40px 16px;">
      <div style="max-width:600px;margin:0 auto;background:#fffdf9;border:1px solid #e8e0d6;border-radius:20px;padding:40px;">
        <p style="font-family:Arial,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;text-align:center;color:#756b82;margin:0 0 24px;">Match by Birth</p>
        <h1 style="font-family:Georgia,serif;font-size:32px;font-weight:500;text-align:center;color:#26212b;margin:0 0 16px;">Your gift pack: ${codes.length} report codes</h1>
        <p style="font-family:Georgia,serif;font-size:17px;line-height:1.75;color:#4d4653;margin:0 0 24px;">Thanks for your order. Each code below gives one person a full compatibility report, free. Each code works once. Send one code to each person you are gifting.</p>
        <table role="presentation" style="width:100%;border-collapse:collapse;margin:0 0 28px;">${codeRows}
        </table>
        <h2 style="font-family:Arial,sans-serif;font-size:12px;letter-spacing:1.6px;text-transform:uppercase;color:#756b82;margin:0 0 8px;">How they use a code</h2>
        <ol style="font-family:Georgia,serif;font-size:16px;line-height:1.75;color:#26212b;margin:0 0 24px;padding-left:20px;">
          <li>Go to matchbybirth.com and enter two names and birth dates.</li>
          <li>On the free result, open the full report.</li>
          <li>Tap "I have a gift code", enter the code and their email. The report is sent to that email. No card needed.</li>
        </ol>
        <div style="text-align:center;margin-top:28px;">
          <a href="${escapeHtml(redeemUrl)}" style="display:inline-block;background:#6d4ca0;color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;font-weight:600;padding:14px 22px;border-radius:10px;">Go to Match by Birth</a>
        </div>
        <p style="font-family:Arial,sans-serif;font-size:11px;line-height:1.5;text-align:center;color:#8b8390;margin:28px 0 0;">Keep this email: it is your receipt and your only copy of the codes. For entertainment and reflection only. This is not professional relationship advice.</p>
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
      subject: input.gift?.recipientName
        ? `Your gift report for ${String(input.gift.recipientName).slice(0, 60)} is ready`
        : `Your Match by Birth report — ${String(input.report.title).slice(0, 120)}`,
      html: renderReportEmail(input.report, input.reportUrl, input.gift || null),
    }),
  });

  if (!response.ok) {
    throw new Error(`Email provider failed with status ${response.status}.`);
  }

  return response.json();
}

async function sendGiftPackEmail(input, options = {}) {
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
      subject: `Your Match by Birth gift pack: ${input.codes.length} report codes`,
      html: renderGiftPackEmail(input.codes, input.redeemUrl),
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
  renderGiftPackEmail,
  sendGiftPackEmail,
  renderReportEmail,
  renderWelcomeEmail,
  sendReportEmail,
  sendWelcomeEmail,
};
