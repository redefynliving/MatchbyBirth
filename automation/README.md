# Match by Birth — Daily Blog Automation

> **Paused (Dec 2026).** The daily schedule in `.github/workflows/blog-sync.yml`
> and the weekly schedule in `.github/workflows/topic-replenish.yml` are
> commented out after the SEO quality cleanup (AdSense flagged "low value
> content"). The code is unchanged and both workflows can still be run by hand.
> To resume: uncomment the `schedule:` block in each workflow, and keep
> `BLOG_AUTO_PUBLISH=0` so new posts land as drafts for review instead of going
> live automatically. Retired post slugs are listed in
> `apps/web/src/data/posts/retired-posts.js`; a re-synced Sanity copy of a
> retired post stays hidden and redirected.

Hooks a free, slop-gated, multi-vertical blog post into the **existing Sanity blog**
(`matchbybirth.com/blog`). Runs daily at 08:00 PT via GitHub Actions. No new domain,
no new site — it writes straight into the live `blogPost` dataset.

## What it publishes
A rotating pool across your real verticals (not just relationships):
- **Numerology** — life-path connection styles (1–7), master numbers, life-path vs zodiac, life path in friendships
- **Groups / family / workplace** — roommate compatibility, friend-group dynamics, teams
- **Seasonal 2026 astro** — Neptune→Aries, Saturn→Aries, Saturn☌Neptune, eclipses, Mercury/Venus/Jupiter retrogrades, etc. (sign-specific angles)
- **Learn / responsible-use** — exact mode vs sun sign, how to read a score responsibly, when NOT to use one

## Quality & legality
- Every post passes the project's existing `content-quality.mjs` slop gate (min 650 words, no generic phrases, required example + internal link, no weak intros).
- Dedup is enforced **against live Sanity slugs** — it will not recreate the 66 pair pages or your existing seasonal/life-path posts.
- Original phrasing only (no scraping). Entertainment-only disclaimer is already on the site.

## How it runs
1. `queue.mjs` picks the next topic (seasonal on its lead date, else earliest unpublished, deduped vs Sanity).
2. `editorial.mjs` drafts via a free LLM (Groq) or an original template fallback.
3. `run-daily.mjs` gates it, then `publish.mjs` writes it to Sanity.
4. `publish.mjs` triggers the Vercel deploy hook so the static site rebuilds and Google indexes it.

## Keeping the queue flowing
- `.github/workflows/topic-replenish.yml` runs weekly on Sunday and can also be run manually.
- It queries all Sanity slugs, calculates the eligible runway, and does nothing while at least 12 topics remain.
- Below 12, it asks the existing OpenAI-compatible LLM for evergreen candidates, rejects malformed/duplicate/pair-comparison topics, and commits enough clean topics to target a 24-topic runway.
- Time-sensitive seasonal topics are deliberately not invented by the LLM. When fewer than two future seasonal entries remain, the workflow warns so the calendar can be refreshed with verified dates.
- The daily workflow emits a warning below 10 eligible topics and fails loudly at zero instead of reporting a false green run.
- Manual run: `npm run topics:replenish` with `SANITY_API_TOKEN`, `LLM_API_URL`, and `LLM_API_KEY` exported.

## Secrets (repo Settings → Secrets)
- `SANITY_PROJECT_ID` (default `4qj4p6px`), `SANITY_DATASET` (`production`), `SANITY_API_VERSION` (`2025-01-01`)
- `SANITY_API_TOKEN` — **write** token
- `LLM_API_URL` (`https://api.groq.com/openai/v1`), `LLM_API_KEY` (free Groq key), `LLM_MODEL` (`openai/gpt-oss-120b` — Groq decommissioned `llama-3.3-70b-versatile` on 2026-08-16)
- `VERCEL_DEPLOY_HOOK` — from Vercel project → Deploy Hooks
- `BLOG_AUTO_PUBLISH` — `1` to auto-publish, `0` to leave as a raw draft for your weekly review

Without `LLM_API_KEY` it still runs using the template fallback (original, passes the gate).
Without `BLOG_AUTO_PUBLISH=1` posts land as raw drafts for review.

## Local test
```
node automation/run-daily.mjs   # needs the secrets exported in your shell
```
