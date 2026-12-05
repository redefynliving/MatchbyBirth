'use strict';

const store = require('./supabase-store.cjs');
const { getLadderPricing } = require('./edition-ladder.cjs');
const {
  getCheckinFollowUp,
  normalizeAnswer,
  recordCheckinAnswer,
} = require('./checkin-service.cjs');

function errorStatus(error) {
  return Number.isInteger(error?.statusCode) ? error.statusCode : 500;
}

// GET  /api/checkin-answer?t=<token>&a=<answer>  one-tap link from the email:
//      records the answer, then redirects to the follow-up page.
// POST /api/checkin-answer {token, answer}       change the answer from the page.
function createCheckinAnswerHandler(dependencies = {}) {
  const env = dependencies.env || process.env;
  const deps = () => ({ store: dependencies.store || store, tokenSecret: env.REPORT_TOKEN_SECRET });
  return async (req, res) => {
    const isGet = req.method === 'GET';
    if (!isGet && req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    }
    const token = String((isGet ? req.query?.t : req.body?.token) || '');
    const answer = normalizeAnswer(isGet ? req.query?.a : req.body?.answer);
    try {
      const recorded = await recordCheckinAnswer({ token, answer }, deps());
      if (isGet) {
        res.statusCode = 303;
        res.setHeader('Location', `/check-in/${encodeURIComponent(token)}?a=${recorded.answer}`);
        res.setHeader('Cache-Control', 'no-store');
        return res.end();
      }
      return res.status(200).json({ ok: true, answer: recorded.answer });
    } catch (error) {
      const statusCode = errorStatus(error);
      if (statusCode >= 500) console.error('check-in answer failed', { message: error.message });
      if (isGet) {
        res.statusCode = 303;
        res.setHeader('Location', `/check-in/${encodeURIComponent(token)}`);
        return res.end();
      }
      return res.status(statusCode).json({
        ok: false,
        error: statusCode >= 500 ? 'Unable to save your answer.' : error.message,
      });
    }
  };
}

// GET /api/checkin?t=<token>  follow-up content plus the next-edition offer.
function createCheckinHandler(dependencies = {}) {
  const env = dependencies.env || process.env;
  return async (req, res) => {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    }
    try {
      const followUp = await getCheckinFollowUp({
        token: String(req.query?.t || ''),
        answer: req.query?.a,
      }, {
        store: dependencies.store || store,
        tokenSecret: env.REPORT_TOKEN_SECRET,
        ladderPricing: getLadderPricing(env),
      });
      res.setHeader('Cache-Control', 'private, no-store');
      return res.status(200).json({ ok: true, ...followUp });
    } catch (error) {
      const statusCode = errorStatus(error);
      if (statusCode >= 500) console.error('check-in load failed', { message: error.message });
      return res.status(statusCode).json({
        ok: false,
        error: statusCode >= 500 ? 'Unable to load this check-in.' : error.message,
      });
    }
  };
}

module.exports = {
  checkinAnswerHandler: createCheckinAnswerHandler(),
  checkinHandler: createCheckinHandler(),
  createCheckinAnswerHandler,
  createCheckinHandler,
};
