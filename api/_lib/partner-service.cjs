'use strict';

const { buildReportFacts, getBlueprint } = require('./report-generator.cjs');
const { verifySignedToken } = require('./retention-tokens.cjs');

// Free teaser for the other person in a paid pair. It shows each person's
// side from calculated evidence only (signs, Moon needs, Life Path themes)
// plus the headline and locked section titles. It never returns report body
// text, birth dates, birth times, places, or the buyer's email.
function buildPartnerTeaser(purchase, report) {
  const payload = purchase?.result?.result_payload;
  const facts = buildReportFacts(payload, {
    reportFocus: report?.content?.focus,
    clarityGoal: report?.content?.clarityGoal,
  });
  const blueprint = getBlueprint(facts.focus);
  return {
    names: facts.people.map((person) => person.name),
    score: facts.score,
    relationship: facts.relationship,
    headline: report?.content?.headline || null,
    strongestLabel: facts.strongestLabel,
    watchLabel: facts.watchLabel,
    focus: facts.focus,
    focusLabel: facts.focusLabel,
    sides: facts.people.map((person) => ({
      name: person.name,
      sunSign: person.sunSign,
      moonSign: person.moon.sign,
      moonApproximate: person.moon.precision !== 'exact',
      needs: person.moon.need,
      bringsToThis: person.moon.strength,
      watchFor: person.moon.watch,
      lifePath: person.lifePath.number
        ? { number: person.lifePath.number, theme: person.lifePath.theme }
        : null,
    })),
    lockedSections: blueprint.sections.map(([, title]) => title),
    resultId: purchase.result_id,
  };
}

async function getPartnerTeaser(token, { store, tokenSecret }) {
  const purchaseId = verifySignedToken('partner', token, tokenSecret);
  if (!purchaseId) return null;
  const purchase = await store.findPurchaseWithResult(purchaseId);
  if (!purchase || purchase.status !== 'delivered' || !purchase.result?.result_payload) return null;
  const report = await store.findReportByPurchaseId(purchaseId);
  if (!report) return null;
  return buildPartnerTeaser(purchase, report);
}

module.exports = { buildPartnerTeaser, getPartnerTeaser };
