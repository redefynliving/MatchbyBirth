'use strict';

const moonphase = require('astronomia/moonphase');
const julian = require('astronomia/julian');
const {
  ACTION_PATTERN,
  MODEL,
  REJECTED_REPORT_PATTERNS,
  buildReportFacts,
  isValidHeadline,
  wordCount,
} = require('./report-generator.cjs');

// Monthly "what's coming for you two" forecast for members. It reuses the
// paid report's facts, model, and safety patterns. It frames the month as
// themes to try and watch, never as predicted events.
const FORECAST_PROMPT_VERSION = 'forecast-v1';
const MONTH_PATTERN = /^(\d{4})-(\d{2})$/;

const DIMENSION_LABELS = {
  chemistry: 'Chemistry',
  communication: 'Communication',
  stability: 'Stability',
  growth: 'Growth',
  intuition: 'Intuition',
};

const DIMENSION_HEADLINES = {
  chemistry: 'Make room for fun',
  communication: 'Say it plainly',
  stability: 'Small promises, kept',
  growth: 'Pick one shared goal',
  intuition: 'Ask before you assume',
};

const DIMENSION_PRACTICE = {
  chemistry: 'plan one thing that is just for fun, with a day and a time, and notice who suggests the next one',
  communication: 'when a message lands wrong, ask "What did you mean by that?" before answering the first interpretation',
  stability: 'choose one small agreement, like confirming plans by a set time, and check at the end of each week whether it held',
  growth: 'name one goal small enough to finish this month, write down who owns the next step, and review it on the last weekend',
  intuition: 'ask "Do you want space, reassurance, or a solution?" the next time one of you goes quiet',
};

function parseMonth(month) {
  const match = MONTH_PATTERN.exec(String(month || ''));
  if (!match) throw new TypeError('Forecast month must be YYYY-MM.');
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  if (monthIndex < 0 || monthIndex > 11) throw new TypeError('Forecast month must be YYYY-MM.');
  return { year, monthIndex };
}

function monthKey(date = new Date()) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

function monthLabel(month) {
  const { year, monthIndex } = parseMonth(month);
  return new Date(Date.UTC(year, monthIndex, 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function decimalYear(date) {
  const year = date.getUTCFullYear();
  const start = Date.UTC(year, 0, 1);
  const end = Date.UTC(year + 1, 0, 1);
  return year + (date.getTime() - start) / (end - start);
}

// New and Full Moon dates (UTC calendar day) that fall inside the month.
function lunarEventsForMonth(month) {
  const { year, monthIndex } = parseMonth(month);
  const events = new Map();
  const probes = [1, 10, 20, 29].map((day) => new Date(Date.UTC(year, monthIndex, day)));
  for (const [name, phase] of [['New Moon', moonphase.newMoon], ['Full Moon', moonphase.full]]) {
    for (const probe of probes) {
      const date = julian.JDEToDate(phase(decimalYear(probe)));
      if (date.getUTCFullYear() !== year || date.getUTCMonth() !== monthIndex) continue;
      const day = date.getUTCDate();
      events.set(`${name}-${day}`, { name, day, date });
    }
  }
  return [...events.values()].sort((left, right) => left.date - right.date);
}

function dayLabel(month, day) {
  const { year, monthIndex } = parseMonth(month);
  return new Date(Date.UTC(year, monthIndex, day)).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

// Each month rotates the spotlight through the score dimensions, starting with
// the lowest one, so members get a different focus every month.
function getMonthFocus(facts, month) {
  const { year, monthIndex } = parseMonth(month);
  const ordered = Object.entries(facts.scores)
    .sort((left, right) => left[1] - right[1])
    .map(([key]) => key)
    .filter((key) => DIMENSION_LABELS[key]);
  const keys = ordered.length > 0 ? ordered : ['communication'];
  const key = keys[(year * 12 + monthIndex) % keys.length];
  return { key, label: DIMENSION_LABELS[key], score: facts.scores[key] ?? facts.score };
}

function buildForecastFacts(resultPayload, month) {
  const facts = buildReportFacts(resultPayload);
  const [first, second] = facts.people;
  const focus = getMonthFocus(facts, month);
  const lunar = lunarEventsForMonth(month);
  const newMoon = lunar.find((event) => event.name === 'New Moon');
  const fullMoon = lunar.find((event) => event.name === 'Full Moon');
  return {
    facts,
    first,
    second,
    month,
    monthLabel: monthLabel(month),
    focus,
    newMoon: newMoon ? dayLabel(month, newMoon.day) : null,
    fullMoon: fullMoon ? dayLabel(month, fullMoon.day) : null,
  };
}

function buildMomentFrames(context) {
  return [
    {
      key: 'start',
      when: context.newMoon ? `Around the New Moon, ${context.newMoon}` : 'Early in the month',
      title: 'Start one small thing',
    },
    {
      key: 'name',
      when: context.fullMoon ? `Around the Full Moon, ${context.fullMoon}` : 'Mid-month',
      title: 'Say the quiet part',
    },
    {
      key: 'focus',
      when: 'All month',
      title: `Your focus: ${context.focus.label}`,
    },
  ];
}

function fallbackBodies(context) {
  const { first, second, focus, facts } = context;
  return {
    start: `${first.name} and ${second.name} score ${facts.score} overall, and the New Moon is a traditional marker for starting something. Use it as a reminder, not a sign. Choose one new habit for the two of you that takes less than ten minutes, such as a weekly check-in or a shared plan for Sunday, and write down who starts it.`,
    name: `${first.name}'s ${first.moon.sign} Moon points to ${first.moon.need}, while ${second.name}'s ${second.moon.sign} Moon points to ${second.moon.need}. Around the Full Moon, ask each other one question you have been holding back. Keep it to one topic, listen to the full answer, and repeat back what you heard before replying.`,
    focus: `${focus.label} scores ${focus.score} in your result, so it gets the spotlight this month. To practice it, ${DIMENSION_PRACTICE[focus.key]}. At the end of the month, compare notes on what changed and keep only what made things easier for both of you.`,
  };
}

function fallbackForecast(resultPayload, month) {
  const context = buildForecastFacts(resultPayload, month);
  const { first, second, facts, focus } = context;
  const bodies = fallbackBodies(context);
  const forecast = {
    title: `${first.name} & ${second.name}`,
    month,
    monthLabel: context.monthLabel,
    headline: DIMENSION_HEADLINES[focus.key],
    overview: `Here is what's coming for ${first.name} and ${second.name} in ${context.monthLabel}: three moments to use, built from your ${facts.score} overall score and your ${facts.relationship} result. ${facts.strongestLabel} is still your strongest area. This month puts ${focus.label.toLowerCase()} in the spotlight. Treat it as a plan to try, not a prediction.`,
    moments: buildMomentFrames(context).map((frame) => ({ ...frame, body: bodies[frame.key] })),
    tryThis: `Pick one of the three moments above and put it on a calendar today. Then check whether it happened.`,
    closing: 'Next month brings a new focus area for the two of you.',
    model: 'fallback-forecast-v1',
    promptVersion: FORECAST_PROMPT_VERSION,
  };
  validateForecast(forecast, resultPayload);
  return forecast;
}

function validateForecast(forecast, resultPayload) {
  const context = buildForecastFacts(resultPayload, forecast?.month);
  if (!isValidHeadline(forecast?.headline)) throw new Error('Forecast needs a short headline.');
  if (!Array.isArray(forecast?.moments) || forecast.moments.length !== 3) {
    throw new Error('Forecast must include three moments.');
  }
  const serialized = [
    forecast.title,
    forecast.headline,
    forecast.overview,
    ...forecast.moments.flatMap((moment) => [moment.when, moment.title, moment.body]),
    forecast.tryThis,
    forecast.closing,
  ].join(' ');
  if (REJECTED_REPORT_PATTERNS.some((pattern) => pattern.test(serialized))) {
    throw new Error('Forecast failed safety, privacy, or writing-quality validation.');
  }
  for (const name of [context.first.name, context.second.name]) {
    if (!serialized.includes(name)) throw new Error('Forecast must name both people.');
  }
  if (!serialized.includes(String(context.facts.score))) {
    throw new Error('Forecast must include the compatibility score.');
  }
  if (!serialized.includes(context.focus.label)) {
    throw new Error('Forecast must name the month focus area.');
  }
  for (const moment of forecast.moments) {
    if (wordCount(moment.body) < 30 || !ACTION_PATTERN.test(moment.body)) {
      throw new Error('Each forecast moment needs substance and an action.');
    }
  }
  const words = wordCount(serialized);
  if (words < 150 || words > 700) throw new Error('Forecast must contain 150 to 700 words.');
  return true;
}

async function generateMonthlyForecast(resultPayload, options = {}) {
  const month = options.month || monthKey(options.now ? options.now() : new Date());
  const apiKey = options.apiKey ?? process.env.ANTHROPIC_API_KEY;
  const fetchImpl = options.fetchImpl || fetch;
  const fallback = fallbackForecast(resultPayload, month);
  if (!apiKey) return fallback;

  const context = buildForecastFacts(resultPayload, month);
  const frames = buildMomentFrames(context);
  try {
    const response = await fetchImpl('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1400,
        system: [
          'Write a short monthly relationship forecast for a saved pair in plain, specific language. Return valid JSON only, with no markdown or emojis.',
          'Treat astrology and numerology as reflective entertainment and a conversation starter. Frame the month as themes to try and notice, never as predicted events.',
          'Write 200 to 450 words. Each moment body needs at least 30 words, one supplied fact, and one action the pair can try.',
          'Use the supplied New Moon and Full Moon dates only as reminders to act, not as causes.',
          'Do not use em dashes, guarantees, predictions, soulmate language, diagnosis, or professional advice.',
          'Use only the supplied names, signs, Moon needs, scores, and focus area. Never invent a birth detail, placement, or past behavior.',
          'Write a headline of two to seven plain words with no numbers or names.',
        ].join(' '),
        messages: [{
          role: 'user',
          content: JSON.stringify({
            month: context.monthLabel,
            focusArea: context.focus,
            newMoon: context.newMoon,
            fullMoon: context.fullMoon,
            requiredFacts: context.facts,
            requiredShape: {
              headline: 'string',
              overview: 'string',
              moments: frames.map((frame) => ({ key: frame.key, when: frame.when, title: frame.title, body: 'string' })),
              tryThis: 'string',
            },
          }),
        }],
      }),
    });
    if (!response.ok) return fallback;
    const data = await response.json();
    let text = String(data?.content?.[0]?.text || '').trim();
    if (text.startsWith('```')) text = text.slice(text.indexOf('\n') + 1);
    if (text.endsWith('```')) text = text.slice(0, -3);
    const parsed = JSON.parse(text.trim());
    const bodies = Object.fromEntries((parsed.moments || []).map((moment) => [moment?.key, moment?.body]));
    if (typeof parsed.overview !== 'string' || typeof parsed.tryThis !== 'string'
      || frames.some((frame) => typeof bodies[frame.key] !== 'string')) {
      return fallback;
    }
    const forecast = {
      ...fallback,
      headline: isValidHeadline(parsed.headline) ? parsed.headline.trim() : fallback.headline,
      overview: parsed.overview,
      moments: frames.map((frame) => ({ ...frame, body: bodies[frame.key] })),
      tryThis: parsed.tryThis,
      model: MODEL,
    };
    validateForecast(forecast, resultPayload);
    return forecast;
  } catch {
    return fallback;
  }
}

module.exports = {
  FORECAST_PROMPT_VERSION,
  buildForecastFacts,
  fallbackForecast,
  generateMonthlyForecast,
  getMonthFocus,
  lunarEventsForMonth,
  monthKey,
  monthLabel,
  validateForecast,
};
