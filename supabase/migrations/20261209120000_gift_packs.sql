-- Gift pack: buyer pays once for 3 single-use gift codes; each code issues one
-- standard report without a Stripe payment.

create table if not exists public.gift_packs (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  code_count integer not null default 3 check (code_count between 1 and 10),
  amount_cents integer not null check (amount_cents > 0),
  currency text not null default 'usd',
  status text not null default 'checkout_created'
    check (status in ('checkout_created', 'paid', 'refunded')),
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text unique,
  email_sent_at timestamptz,
  provider_email_id text,
  last_error text,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  refunded_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.gift_codes (
  id uuid primary key default gen_random_uuid(),
  gift_pack_id uuid not null references public.gift_packs(id) on delete restrict,
  slot integer not null check (slot >= 1),
  code text not null unique,
  redeemed_at timestamptz,
  redeemed_purchase_id uuid unique references public.purchases(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (gift_pack_id, slot)
);

create index if not exists gift_codes_pack_idx on public.gift_codes (gift_pack_id);

-- Redeemed gift codes create a purchase row with amount 0.
alter table public.purchases
  drop constraint if exists purchases_amount_cents_check;
alter table public.purchases
  add constraint purchases_amount_cents_check check (amount_cents >= 0);

alter table public.gift_packs enable row level security;
alter table public.gift_codes enable row level security;

revoke all on public.gift_packs from anon, authenticated;
revoke all on public.gift_codes from anon, authenticated;

grant all on public.gift_packs to service_role;
grant all on public.gift_codes to service_role;
