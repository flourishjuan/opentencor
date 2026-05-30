-- ============================================================
--  OpenTencor AI — Database Schema  (Phase 2)
--  Run order: schema.sql  ->  rls-policies.sql  ->  seed.sql
--
--  Target: Supabase (PostgreSQL 15+). Compatible with Supabase Auth
--  (auth.users). Row Level Security is ENABLED in rls-policies.sql.
-- ============================================================

create extension if not exists pgcrypto;   -- gen_random_uuid(), crypt()

-- ------------------------------------------------------------
--  Shared helper: keep updated_at fresh on UPDATE
-- ------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
--  TABLES
-- ============================================================

-- ---- profiles : one row per auth user, holds the role -------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  full_name   text default '',
  avatar_url  text,
  role        text not null default 'buyer'
              check (role in ('buyer', 'seller', 'admin')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---- seller_profiles : Stripe Connect + vendor info ---------
create table if not exists public.seller_profiles (
  id                         uuid primary key default gen_random_uuid(),
  user_id                    uuid not null unique
                             references public.profiles (id) on delete cascade,
  business_name              text,
  bio                        text,
  stripe_connect_account_id  text,
  payout_enabled             boolean not null default false,
  created_at                 timestamptz not null default now(),
  updated_at                 timestamptz not null default now()
);

-- ---- gpu_listings : what sellers offer ----------------------
create table if not exists public.gpu_listings (
  id              uuid primary key default gen_random_uuid(),
  seller_id       uuid not null references public.profiles (id) on delete cascade,
  title           text not null,
  gpu_model       text not null,
  gpu_count       int  not null default 1 check (gpu_count > 0),
  vram_gb         int  check (vram_gb >= 0),
  price_per_hour  numeric(10, 2) not null check (price_per_hour >= 0),
  region          text,
  description     text,
  specs           jsonb not null default '{}'::jsonb,
  status          text  not null default 'active'
                  check (status in ('active', 'paused', 'removed')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ---- bookings : a buyer renting a listing -------------------
create table if not exists public.bookings (
  id               uuid primary key default gen_random_uuid(),
  buyer_id         uuid not null references public.profiles (id) on delete cascade,
  seller_id        uuid not null references public.profiles (id) on delete cascade,
  listing_id       uuid not null references public.gpu_listings (id) on delete restrict,
  start_time       timestamptz,
  end_time         timestamptz,
  hours            numeric(10, 2) check (hours >= 0),
  hourly_rate      numeric(10, 2) not null,         -- snapshot at booking time
  total_amount     numeric(10, 2) not null,
  platform_fee     numeric(10, 2) not null default 0,
  seller_earnings  numeric(10, 2) not null default 0,
  status           text not null default 'pending'
                   check (status in ('pending', 'active', 'completed', 'cancelled')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ---- payments : Stripe Checkout records ---------------------
--  Written server-side by Netlify Functions (service role). RLS
--  grants buyers read access to their own rows only.
create table if not exists public.payments (
  id                          uuid primary key default gen_random_uuid(),
  booking_id                  uuid references public.bookings (id) on delete set null,
  buyer_id                    uuid not null references public.profiles (id) on delete cascade,
  stripe_checkout_session_id  text,
  stripe_payment_intent_id    text,
  amount                      numeric(10, 2) not null,
  platform_fee                numeric(10, 2) not null default 0,
  currency                    text not null default 'usd',
  status                      text not null default 'pending'
                              check (status in ('pending', 'paid', 'failed', 'refunded')),
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

-- ---- payouts : Stripe Connect transfers to sellers ----------
create table if not exists public.payouts (
  id                 uuid primary key default gen_random_uuid(),
  seller_id          uuid not null references public.profiles (id) on delete cascade,
  booking_id         uuid references public.bookings (id) on delete set null,
  stripe_transfer_id text,
  amount             numeric(10, 2) not null,
  currency           text not null default 'usd',
  status             text not null default 'pending'
                     check (status in ('pending', 'paid', 'failed')),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- ---- support_messages : contact / support inbox -------------
create table if not exists public.support_messages (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.profiles (id) on delete set null,
  email       text not null,
  subject     text,
  message     text not null,
  status      text not null default 'open' check (status in ('open', 'closed')),
  created_at  timestamptz not null default now()
);

-- ---- blog_posts : marketing / SEO content -------------------
create table if not exists public.blog_posts (
  id               uuid primary key default gen_random_uuid(),
  author_id        uuid references public.profiles (id) on delete set null,
  slug             text not null unique,
  title            text not null,
  excerpt          text,
  content          text,
  cover_image_url  text,
  published        boolean not null default false,
  published_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ---- admin_logs : append-only audit trail -------------------
create table if not exists public.admin_logs (
  id           uuid primary key default gen_random_uuid(),
  admin_id     uuid references public.profiles (id) on delete set null,
  action       text not null,
  entity_type  text,
  entity_id    uuid,
  metadata     jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now()
);

-- ============================================================
--  INDEXES
-- ============================================================
create index if not exists idx_gpu_listings_seller   on public.gpu_listings (seller_id);
create index if not exists idx_gpu_listings_status    on public.gpu_listings (status);
create index if not exists idx_bookings_buyer         on public.bookings (buyer_id);
create index if not exists idx_bookings_seller        on public.bookings (seller_id);
create index if not exists idx_bookings_listing       on public.bookings (listing_id);
create index if not exists idx_payments_buyer         on public.payments (buyer_id);
create index if not exists idx_payments_booking       on public.payments (booking_id);
create index if not exists idx_payouts_seller         on public.payouts (seller_id);
create index if not exists idx_blog_posts_published   on public.blog_posts (published);
create index if not exists idx_support_user           on public.support_messages (user_id);

-- ============================================================
--  ROLE HELPERS  (SECURITY DEFINER — read role without
--  tripping RLS recursion on the profiles table)
-- ============================================================
create or replace function public.get_my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ============================================================
--  AUTH HOOK — create a profile row when a user signs up.
--  Role is sanitized: a user can self-select buyer/seller only,
--  NEVER admin. Admin must be granted manually / by another admin.
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
begin
  requested_role := lower(coalesce(new.raw_user_meta_data ->> 'role', 'buyer'));
  if requested_role not in ('buyer', 'seller') then
    requested_role := 'buyer';
  end if;

  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    requested_role
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
--  ROLE GUARD — block users from escalating their own role.
--  auth.uid() is NULL for service-role / seed contexts, which
--  are allowed to set roles (e.g. promoting an admin).
-- ============================================================
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null
     and (new.role is distinct from old.role)
     and not public.is_admin() then
    raise exception 'Only admins can change a profile role';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_profile_role_update on public.profiles;
create trigger guard_profile_role_update
  before update on public.profiles
  for each row execute function public.guard_profile_role();

-- ============================================================
--  updated_at triggers
-- ============================================================
create trigger trg_profiles_updated        before update on public.profiles        for each row execute function public.set_updated_at();
create trigger trg_seller_profiles_updated  before update on public.seller_profiles for each row execute function public.set_updated_at();
create trigger trg_gpu_listings_updated     before update on public.gpu_listings    for each row execute function public.set_updated_at();
create trigger trg_bookings_updated         before update on public.bookings        for each row execute function public.set_updated_at();
create trigger trg_payments_updated         before update on public.payments        for each row execute function public.set_updated_at();
create trigger trg_payouts_updated          before update on public.payouts         for each row execute function public.set_updated_at();
create trigger trg_blog_posts_updated       before update on public.blog_posts      for each row execute function public.set_updated_at();
