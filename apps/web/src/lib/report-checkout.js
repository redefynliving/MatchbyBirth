// Small client helpers for the report checkout endpoints, shared by the
// result modal, the private report page, the check-in page, and the partner page.

async function postJson(path, body) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Unable to start checkout.');
  if (!data.url) throw new Error('Checkout did not return a payment link.');
  return data;
}

export function startReportCheckout({
  resultId,
  email,
  reportFocus,
  clarityGoal,
  situation,
  ladder,
  marketingConsent = false,
  reportType = 'standard',
}) {
  return postJson('/api/create-checkout-session', {
    resultId,
    email,
    reportFocus,
    reportType,
    marketingConsent,
    ...(clarityGoal ? { clarityGoal } : {}),
    ...(situation ? { situation } : {}),
    ...(ladder ? { ladder } : {}),
  });
}

export function startMembershipCheckout({ resultId, email }) {
  return postJson('/api/create-subscription-checkout', { resultId, email });
}
