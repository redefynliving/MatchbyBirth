-- Report retention: day-7 check-ins, monthly pair forecasts for members,
-- and membership state on subscribers. Apply before deploying the
-- report-retention branch.

alter table public.email_subscribers
  add column if not exists membership_status text,
  add column if not exists membership_started_at timestamptz;

alter table public.email_subscribers
  drop constraint if exists email_subscribers_membership_status_check;

alter table public.email_subscribers
  add constraint email_subscribers_membership_status_check
  check (membership_status is null or membership_status in ('active', 'canceled'));

create index if not exists email_subscribers_membership_idx
  on public.email_subscribers (membership_status)
  where membership_status = 'active';

-- One check-in per delivered report, sent seven days after delivery.
create table if not exists public.report_checkins (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null unique references public.purchases(id) on delete cascade,
  email text not null,
  report_focus text not null default 'full_compatibility',
  send_after timestamptz not null,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'sent', 'skipped', 'failed')),
  attempts integer not null default 0 check (attempts >= 0),
  sent_at timestamptz,
  provider_email_id text,
  answer text check (answer is null or answer in ('helped', 'mixed', 'harder')),
  answered_at timestamptz,
  last_error text,
  created_at timestamptz not null default now()
);

create index if not exists report_checkins_due_idx
  on public.report_checkins (send_after)
  where status = 'scheduled';

-- One forecast per member per month for the pair saved at subscription time.
create table if not exists public.pair_forecasts (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  result_id uuid not null references public.results(id) on delete cascade,
  month text not null check (month ~ '^[0-9]{4}-[0-9]{2}$'),
  access_token_hash text not null unique,
  content jsonb not null,
  model text not null,
  prompt_version text not null,
  provider_email_id text,
  emailed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (email, month)
);

create index if not exists pair_forecasts_month_idx on public.pair_forecasts (month);

alter table public.report_checkins enable row level security;
alter table public.pair_forecasts enable row level security;

revoke all on public.report_checkins from anon, authenticated;
revoke all on public.pair_forecasts from anon, authenticated;

grant all on public.report_checkins to service_role;
grant all on public.pair_forecasts to service_role;

-- Backfill: subscribers who joined through subscription checkout and have not
-- unsubscribed become active members, so existing members get forecasts.
update public.email_subscribers
  set membership_status = 'active',
      membership_started_at = coalesce(membership_started_at, consented_at)
  where consent_source = 'subscription_checkout'
    and unsubscribed_at is null
    and membership_status is null;
