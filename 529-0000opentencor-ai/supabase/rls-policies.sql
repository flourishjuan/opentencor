-- ============================================================
--  OpenTencor AI — Row Level Security Policies  (Phase 2)
--  Run AFTER schema.sql.
--
--  Model:
--    buyer  : view active listings; read/create own bookings; read own payments.
--    seller : manage own listings; see bookings/payouts for own listings.
--    admin  : full access everywhere (via public.is_admin()).
--
--  The service role used by Netlify Functions BYPASSES RLS, so
--  financial writes (payments, payouts, booking totals) happen there.
-- ============================================================

-- ------------------------------------------------------------
--  Enable RLS on every table
-- ------------------------------------------------------------
alter table public.profiles         enable row level security;
alter table public.seller_profiles  enable row level security;
alter table public.gpu_listings     enable row level security;
alter table public.bookings         enable row level security;
alter table public.payments         enable row level security;
alter table public.payouts          enable row level security;
alter table public.support_messages enable row level security;
alter table public.blog_posts       enable row level security;
alter table public.admin_logs       enable row level security;

-- ------------------------------------------------------------
--  Base grants. RLS still gates every row; grants just let the
--  anon/authenticated API roles attempt the operation.
-- ------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.gpu_listings, public.blog_posts, public.seller_profiles to anon;
grant insert on public.support_messages to anon;

-- ============================================================
--  profiles
-- ============================================================
drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists profiles_insert_self on public.profiles;
create policy profiles_insert_self on public.profiles
  for insert with check (auth.uid() = id or public.is_admin());

-- Role escalation is additionally blocked by guard_profile_role() trigger.
drop policy if exists profiles_update_own_or_admin on public.profiles;
create policy profiles_update_own_or_admin on public.profiles
  for update using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

drop policy if exists profiles_delete_admin on public.profiles;
create policy profiles_delete_admin on public.profiles
  for delete using (public.is_admin());

-- ============================================================
--  seller_profiles  (public vendor info readable by anyone)
-- ============================================================
drop policy if exists seller_profiles_select_all on public.seller_profiles;
create policy seller_profiles_select_all on public.seller_profiles
  for select using (true);

drop policy if exists seller_profiles_insert_own on public.seller_profiles;
create policy seller_profiles_insert_own on public.seller_profiles
  for insert with check (auth.uid() = user_id or public.is_admin());

drop policy if exists seller_profiles_update_own on public.seller_profiles;
create policy seller_profiles_update_own on public.seller_profiles
  for update using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

drop policy if exists seller_profiles_delete_own on public.seller_profiles;
create policy seller_profiles_delete_own on public.seller_profiles
  for delete using (auth.uid() = user_id or public.is_admin());

-- ============================================================
--  gpu_listings
--   - anyone sees ACTIVE listings
--   - a seller sees + manages their own (any status)
--   - admin manages all
-- ============================================================
drop policy if exists gpu_listings_select_public on public.gpu_listings;
create policy gpu_listings_select_public on public.gpu_listings
  for select using (
    status = 'active'
    or seller_id = auth.uid()
    or public.is_admin()
  );

drop policy if exists gpu_listings_insert_seller on public.gpu_listings;
create policy gpu_listings_insert_seller on public.gpu_listings
  for insert with check (
    seller_id = auth.uid()
    and (public.get_my_role() in ('seller', 'admin'))
  );

drop policy if exists gpu_listings_update_owner on public.gpu_listings;
create policy gpu_listings_update_owner on public.gpu_listings
  for update using (seller_id = auth.uid() or public.is_admin())
  with check (seller_id = auth.uid() or public.is_admin());

drop policy if exists gpu_listings_delete_owner on public.gpu_listings;
create policy gpu_listings_delete_owner on public.gpu_listings
  for delete using (seller_id = auth.uid() or public.is_admin());

-- ============================================================
--  bookings
--   - buyer sees own; seller sees bookings for their listings; admin all
-- ============================================================
drop policy if exists bookings_select_party on public.bookings;
create policy bookings_select_party on public.bookings
  for select using (
    buyer_id = auth.uid()
    or seller_id = auth.uid()
    or public.is_admin()
  );

drop policy if exists bookings_insert_buyer on public.bookings;
create policy bookings_insert_buyer on public.bookings
  for insert with check (buyer_id = auth.uid() or public.is_admin());

drop policy if exists bookings_update_party on public.bookings;
create policy bookings_update_party on public.bookings
  for update using (
    buyer_id = auth.uid()
    or seller_id = auth.uid()
    or public.is_admin()
  )
  with check (
    buyer_id = auth.uid()
    or seller_id = auth.uid()
    or public.is_admin()
  );

drop policy if exists bookings_delete_admin on public.bookings;
create policy bookings_delete_admin on public.bookings
  for delete using (public.is_admin());

-- ============================================================
--  payments  (writes happen via service role in functions)
--   - buyer reads own; admin reads/manages all
-- ============================================================
drop policy if exists payments_select_owner on public.payments;
create policy payments_select_owner on public.payments
  for select using (buyer_id = auth.uid() or public.is_admin());

drop policy if exists payments_admin_write on public.payments;
create policy payments_admin_write on public.payments
  for all using (public.is_admin()) with check (public.is_admin());

-- ============================================================
--  payouts  (writes happen via service role in functions)
--   - seller reads own; admin reads/manages all
-- ============================================================
drop policy if exists payouts_select_owner on public.payouts;
create policy payouts_select_owner on public.payouts
  for select using (seller_id = auth.uid() or public.is_admin());

drop policy if exists payouts_admin_write on public.payouts;
create policy payouts_admin_write on public.payouts
  for all using (public.is_admin()) with check (public.is_admin());

-- ============================================================
--  support_messages
--   - anyone (incl. anon) can submit
--   - user reads own; admin manages all
-- ============================================================
drop policy if exists support_insert_any on public.support_messages;
create policy support_insert_any on public.support_messages
  for insert with check (
    user_id is null or user_id = auth.uid() or public.is_admin()
  );

drop policy if exists support_select_owner on public.support_messages;
create policy support_select_owner on public.support_messages
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists support_update_admin on public.support_messages;
create policy support_update_admin on public.support_messages
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists support_delete_admin on public.support_messages;
create policy support_delete_admin on public.support_messages
  for delete using (public.is_admin());

-- ============================================================
--  blog_posts
--   - anyone reads PUBLISHED posts; author/admin read drafts
--   - only admin writes
-- ============================================================
drop policy if exists blog_select_published on public.blog_posts;
create policy blog_select_published on public.blog_posts
  for select using (
    published = true
    or author_id = auth.uid()
    or public.is_admin()
  );

drop policy if exists blog_admin_write on public.blog_posts;
create policy blog_admin_write on public.blog_posts
  for all using (public.is_admin()) with check (public.is_admin());

-- ============================================================
--  admin_logs  (admin-only; append-only by convention)
-- ============================================================
drop policy if exists admin_logs_select_admin on public.admin_logs;
create policy admin_logs_select_admin on public.admin_logs
  for select using (public.is_admin());

drop policy if exists admin_logs_insert_admin on public.admin_logs;
create policy admin_logs_insert_admin on public.admin_logs
  for insert with check (public.is_admin());
