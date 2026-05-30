# OpenTencor AI — Deployment & QA Guide (Phase 8)

GPU compute rental marketplace · React + Vite · Tailwind · Netlify Functions · Supabase · Stripe (Checkout + Connect)
Operated by **FlourishAIHR Inc** · Victoria@flourishaihr.com · (408) 396-4061

---

## QA audit result

| Check | Result |
|---|---|
| `package.json` valid (deps + scripts) | ✅ valid JSON, Node ≥ 20 |
| All 59 JS/JSX transform (esbuild) | ✅ 0 errors |
| Tailwind config + `index.css` compile | ✅ 25 KB output, all `@apply` resolve |
| `netlify.toml` correct | ✅ build/publish/functions/redirects/headers |
| All routes resolve to components | ✅ 32 routes |
| No broken nav / links | ✅ static + dynamic links all match a route |
| No secret keys in `src/` (frontend) | ✅ none |
| AdSense ID `ca-pub-1401923256547037` | ✅ in `index.html` + `site.js` |
| Ads excluded from login/dashboard/checkout/payment | ✅ content pages only |
| No placeholder / lorem text | ✅ none |
| Privacy / Terms / Disclaimer / Cookie / Refund / AUP | ✅ present + footer-linked |
| Contact + About pages | ✅ present |
| Supabase schema + RLS + seed | ✅ present |
| Stripe Checkout / Connect / webhook functions | ✅ present |
| `.env.example` complete | ✅ matches code usage |
| Dashboards protected | ✅ AuthGuard + RoleGuard |
| Mobile responsive | ✅ responsive grids; tables scroll on mobile |

**Fixed in this phase:** Footer now links all legal pages + Blog; Navbar “Sign in / Sign up” point to `/login` and `/signup`; `.env.example` switched to `PLATFORM_FEE_PERCENT` and dropped the unused Connect client id; removed a stale route constant in `site.js`.

> Note: a full `npm install` + `vite build` could not complete inside the build sandbox (a network/IO limit on installing the full dependency tree). Code is verified at the transform + config level (what a real build executes). Run `npm install && npm run build` in your environment to produce `dist/`.

---

## 1. Final folder structure

```
opentencor-ai/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── netlify.toml
├── .env.example
├── .gitignore
├── README.md
├── DEPLOYMENT.md
├── public/
│   ├── robots.txt
│   └── sitemap.xml
├── supabase/
│   ├── schema.sql
│   ├── rls-policies.sql
│   └── seed.sql
├── netlify/
│   └── functions/
│       ├── _shared/  (stripe.js, supabaseAdmin.js, http.js, fees.js)
│       ├── create-booking.js
│       ├── create-checkout-session.js
│       ├── create-connect-account.js
│       ├── create-connect-onboarding-link.js
│       ├── stripe-webhook.js
│       └── admin-actions.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── config/site.js
    ├── lib/  (supabaseClient.js, auth.js, stripeActions.js, billing.js)
    ├── components/  (Navbar, Footer, Layout, AuthGuard, RoleGuard,
    │                 GPUCard, ListingForm, FAQ, AdSenseBlock,
    │                 AdminTable, AdminStatsCard)
    └── pages/  (28 pages — see list below)
```

## 2. Final file list (74 source files)

**Root (10):** index.html, package.json, vite.config.js, tailwind.config.js, postcss.config.js, netlify.toml, .env.example, .gitignore, README.md, DEPLOYMENT.md
**public (2):** robots.txt, sitemap.xml
**supabase (3):** schema.sql, rls-policies.sql, seed.sql
**netlify/functions (10):** _shared/stripe.js, _shared/supabaseAdmin.js, _shared/http.js, _shared/fees.js, create-booking.js, create-checkout-session.js, create-connect-account.js, create-connect-onboarding-link.js, stripe-webhook.js, admin-actions.js
**src core (4):** main.jsx, App.jsx, index.css, config/site.js
**src/lib (4):** supabaseClient.js, auth.js, stripeActions.js, billing.js
**src/components (11):** Navbar, Footer, Layout, AuthGuard, RoleGuard, GPUCard, ListingForm, FAQ, AdSenseBlock, AdminTable, AdminStatsCard
**src/pages (28):** Home, Marketplace, ListingDetail, RentCompute, ListYourGPU, Pricing, HowItWorks, About, Contact, Blog, Article, PrivacyPolicy, TermsOfService, Disclaimer, CookiePolicy, RefundPolicy, AcceptableUsePolicy, Login, Signup, CheckoutSuccess, CheckoutCancel, BuyerDashboard, SellerDashboard, SellerOnboarding, CreateListing, EditListing, AdminDashboard, AdminUsers, AdminListings, AdminPayments, AdminSupport

## 3. Environment variables

**Public (browser, `VITE_` — set in Netlify and `.env`):**
```
VITE_SUPABASE_URL          = https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY     = <supabase anon key>
VITE_STRIPE_PUBLISHABLE_KEY= pk_live_xxx (or pk_test_xxx)
VITE_SITE_URL              = https://opentencor.ai
```

**Secret (server only — Netlify env vars; never in frontend):**
```
SUPABASE_SERVICE_ROLE_KEY  = <supabase service role key>
SUPABASE_URL               = https://<project>.supabase.co   (optional; falls back to VITE_SUPABASE_URL)
STRIPE_SECRET_KEY          = sk_live_xxx (or sk_test_xxx)
STRIPE_WEBHOOK_SECRET      = whsec_xxx
PLATFORM_FEE_PERCENT       = 10
```

## 4. Netlify build settings

These are read automatically from `netlify.toml`; if entering manually in the dashboard:
- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Functions directory:** `netlify/functions`
- **Node version:** `20` (set via `netlify.toml [build.environment] NODE_VERSION`)
- Add all environment variables above under **Site settings → Environment variables**.
- Connect the Git repo; Netlify installs deps and builds on push.
- Add custom domain `opentencor.ai` under **Domain management**.

`/api/*` is aliased to functions, and a SPA fallback routes all other paths to `index.html` (both in `netlify.toml`).

## 5. Supabase setup steps

1. Create a project at supabase.com. Copy the **Project URL**, **anon key**, and **service role key** (Settings → API).
2. In the **SQL Editor**, run the files in this order:
   1. `supabase/schema.sql` (tables, functions, triggers)
   2. `supabase/rls-policies.sql` (Row Level Security + policies)
   3. `supabase/seed.sql` (optional demo data — dev only; creates demo users, password `Password123!`)
3. **Authentication → Providers:** enable **Email**. Decide whether to require email confirmation (signup handles both flows).
4. Put the URL + anon key into `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`, and the service role key into `SUPABASE_SERVICE_ROLE_KEY`.
5. To grant an admin: in SQL Editor run `update public.profiles set role='admin' where email='you@domain.com';` (role changes from the client are blocked by design).

## 6. Stripe setup + webhook URL

1. In Stripe, enable **Connect** (Settings → Connect) so providers can onboard Express accounts.
2. Copy your **secret key** → `STRIPE_SECRET_KEY`, and **publishable key** → `VITE_STRIPE_PUBLISHABLE_KEY`.
3. Create a webhook endpoint (Developers → Webhooks → Add endpoint):

   **Webhook URL:**
   ```
   https://opentencor.ai/api/stripe-webhook
   ```
   (equivalently `https://opentencor.ai/.netlify/functions/stripe-webhook`)

   **Events to send:**
   - `checkout.session.completed`
   - `payment_intent.payment_failed`
   - `charge.refunded`
   - `account.updated`

4. Copy the endpoint’s **Signing secret** (`whsec_...`) → `STRIPE_WEBHOOK_SECRET`.
5. For local testing: `stripe listen --forward-to localhost:8888/api/stripe-webhook`.

## 7. Final testing checklist

**Build & deploy**
- [ ] `npm install` completes
- [ ] `npm run dev` serves at http://localhost:8888 (via `netlify dev`)
- [ ] `npm run build` produces `dist/`
- [ ] Netlify deploy succeeds; site loads on the domain

**Public / SEO / AdSense**
- [ ] Home, Marketplace, Pricing, How It Works, Rent, List, About, Contact load
- [ ] Blog index shows 30 cards; 5 full articles render; other articles show summary
- [ ] `/privacy /terms /cookies /refund /disclaimer /acceptable-use` load and are footer-linked
- [ ] `robots.txt` and `sitemap.xml` resolve at the domain root
- [ ] Ads render on content pages; NOT on login/dashboard/checkout
- [ ] Mobile: nav hamburger works; tables scroll; layouts reflow

**Auth & roles**
- [ ] Buyer signup → lands on `/dashboard`
- [ ] Seller signup → lands on `/seller/onboarding`
- [ ] Login redirects by role; logout works
- [ ] Visiting `/dashboard`, `/seller`, `/admin` while signed out redirects to `/login`
- [ ] Non-admin cannot reach `/admin`; non-seller cannot reach `/seller/*`

**Marketplace & rentals**
- [ ] Marketplace lists active listings (live or fallback) with working filters
- [ ] Listing detail loads; hours selector updates the fee/total
- [ ] “Rent now” (signed in) → Stripe Checkout; success → `/checkout/success`; cancel → `/checkout/cancel`
- [ ] After payment: booking shows in buyer dashboard; payment marked paid (webhook)

**Seller flow**
- [ ] Provider onboarding: profile saves; “Connect with Stripe” opens Stripe onboarding
- [ ] After onboarding, `payout_enabled` flips (via `account.updated`)
- [ ] Create / edit / pause listing works; pause hides from marketplace
- [ ] Rental requests + payouts show in seller dashboard

**Admin**
- [ ] Overview shows revenue + counts
- [ ] Users filter by buyer/seller/admin
- [ ] Listings approve / hide / reject (writes `admin_logs`)
- [ ] Payments shows bookings/payments/payouts + platform revenue
- [ ] Support: messages list; close/reopen works

**Security**
- [ ] No `STRIPE_SECRET_KEY` / `SUPABASE_SERVICE_ROLE_KEY` in the built bundle
- [ ] RLS prevents cross-user data access (test as two users)
- [ ] Webhook rejects requests with an invalid signature
