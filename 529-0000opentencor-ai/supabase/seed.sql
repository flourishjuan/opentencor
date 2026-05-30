-- ============================================================
--  OpenTencor AI — Seed Data  (Phase 2)
--  Run AFTER schema.sql and rls-policies.sql.
--
--  Intended for LOCAL / DEV (supabase db reset, or the SQL editor).
--  It creates demo auth users so listings have real FK owners.
--  Demo password for all accounts: Password123!
--  Idempotent: safe to re-run (ON CONFLICT DO NOTHING).
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
--  Demo auth users. The on_auth_user_created trigger will
--  auto-create matching rows in public.profiles.
-- ------------------------------------------------------------
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
values
  ('00000000-0000-0000-0000-000000000000',
   '11111111-1111-1111-1111-111111111111',
   'authenticated', 'authenticated', 'seller1@opentencor.ai',
   crypt('Password123!', gen_salt('bf')),
   now(), now(), now(),
   '{"provider":"email","providers":["email"]}',
   '{"full_name":"Ada GPU Farm","role":"seller"}',
   '', '', '', ''),

  ('00000000-0000-0000-0000-000000000000',
   '22222222-2222-2222-2222-222222222222',
   'authenticated', 'authenticated', 'seller2@opentencor.ai',
   crypt('Password123!', gen_salt('bf')),
   now(), now(), now(),
   '{"provider":"email","providers":["email"]}',
   '{"full_name":"Hopper Cloud Labs","role":"seller"}',
   '', '', '', ''),

  ('00000000-0000-0000-0000-000000000000',
   '33333333-3333-3333-3333-333333333333',
   'authenticated', 'authenticated', 'admin@opentencor.ai',
   crypt('Password123!', gen_salt('bf')),
   now(), now(), now(),
   '{"provider":"email","providers":["email"]}',
   '{"full_name":"OpenTencor Admin","role":"buyer"}',
   '', '', '', '')
on conflict (id) do nothing;

-- Promote the admin (signup can never self-assign admin; do it here).
update public.profiles
   set role = 'admin', full_name = 'OpenTencor Admin'
 where id = '33333333-3333-3333-3333-333333333333';

-- ------------------------------------------------------------
--  Seller profiles
-- ------------------------------------------------------------
insert into public.seller_profiles (user_id, business_name, bio, payout_enabled)
values
  ('11111111-1111-1111-1111-111111111111', 'Ada GPU Farm',
   'Independent operator running data-center A100 and L40S nodes in Oregon.', true),
  ('22222222-2222-2222-2222-222222222222', 'Hopper Cloud Labs',
   'H100 SXM clusters with NVLink for large-model training and inference.', true)
on conflict (user_id) do nothing;

-- ------------------------------------------------------------
--  Sample GPU listings
-- ------------------------------------------------------------
insert into public.gpu_listings
  (seller_id, title, gpu_model, gpu_count, vram_gb, price_per_hour, region, description, specs, status)
values
  ('11111111-1111-1111-1111-111111111111',
   'NVIDIA A100 80GB — single node', 'NVIDIA A100 80GB', 1, 80, 1.89, 'us-west',
   'Single A100 80GB ideal for fine-tuning and mid-size inference workloads.',
   '{"cpu":"AMD EPYC 7543","cpu_cores":32,"ram_gb":256,"storage":"2TB NVMe","interconnect":"PCIe Gen4"}'::jsonb,
   'active'),

  ('11111111-1111-1111-1111-111111111111',
   'NVIDIA L40S — render & inference', 'NVIDIA L40S', 1, 48, 0.95, 'us-west',
   'Cost-effective L40S for diffusion models, rendering, and inference.',
   '{"cpu":"Intel Xeon Gold 6338","cpu_cores":24,"ram_gb":128,"storage":"1TB NVMe","interconnect":"PCIe Gen4"}'::jsonb,
   'active'),

  ('22222222-2222-2222-2222-222222222222',
   'NVIDIA H100 SXM 80GB — 8x NVLink', 'NVIDIA H100 SXM', 8, 640, 24.00, 'us-east',
   '8x H100 SXM with NVLink for large-scale distributed training.',
   '{"cpu":"AMD EPYC 9654","cpu_cores":192,"ram_gb":2048,"storage":"8TB NVMe","interconnect":"NVLink + InfiniBand"}'::jsonb,
   'active'),

  ('22222222-2222-2222-2222-222222222222',
   'NVIDIA H100 PCIe 80GB — single', 'NVIDIA H100 PCIe', 1, 80, 3.49, 'us-east',
   'Single H100 PCIe for training experiments and high-throughput inference.',
   '{"cpu":"AMD EPYC 9354","cpu_cores":32,"ram_gb":384,"storage":"2TB NVMe","interconnect":"PCIe Gen5"}'::jsonb,
   'active'),

  ('22222222-2222-2222-2222-222222222222',
   'NVIDIA RTX 4090 — budget dev box', 'NVIDIA RTX 4090', 1, 24, 0.44, 'us-east',
   'Affordable 4090 for prototyping, small models, and development.',
   '{"cpu":"Intel Core i9-13900K","cpu_cores":24,"ram_gb":64,"storage":"1TB NVMe","interconnect":"PCIe Gen4"}'::jsonb,
   'paused')
on conflict do nothing;

-- ------------------------------------------------------------
--  Sample blog posts (authored by admin)
-- ------------------------------------------------------------
insert into public.blog_posts
  (author_id, slug, title, excerpt, content, published, published_at)
values
  ('33333333-3333-3333-3333-333333333333',
   'welcome-to-opentencor-ai',
   'Welcome to OpenTencor AI',
   'A new marketplace connecting GPU owners with the people who need compute.',
   'OpenTencor AI lets anyone rent GPU compute by the hour, or earn by listing idle GPUs. This first post walks through what the marketplace is and who it is for.',
   true, now()),

  ('33333333-3333-3333-3333-333333333333',
   'how-gpu-rental-pricing-works',
   'How GPU Rental Pricing Works',
   'Understand hourly rates, the platform fee, and how seller payouts are calculated.',
   'Every listing sets an hourly rate. When a buyer books, the platform applies a fee and the remainder is paid out to the seller. This post breaks down a sample booking end to end.',
   true, now()),

  ('33333333-3333-3333-3333-333333333333',
   'choosing-the-right-gpu',
   'Choosing the Right GPU for Your Workload',
   'A100 vs H100 vs L40S vs RTX 4090 — picking hardware that fits your task and budget.',
   'Not every workload needs an H100. This guide compares common GPUs across training, fine-tuning, inference, and rendering so you can match hardware to your needs.',
   true, now())
on conflict (slug) do nothing;
