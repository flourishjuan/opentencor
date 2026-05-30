# OpenTencor AI

GPU compute rental marketplace — React + Vite, Tailwind, Netlify Functions, Supabase, Stripe (Checkout + Connect).
By FlourishAIHR Inc · https://opentencor.ai

> **Status: Phase 1 — scaffolding only.** App pages, functions, and DB schema land in later phases.

## Setup

```bash
npm install
cp .env.example .env   # then fill in your keys
npm run dev            # runs `netlify dev` at http://localhost:8888
```

## Environment

All config lives in `src/config/site.js`. **Secrets never go there** — put them in `.env` locally and in
Netlify → Site settings → Environment variables for deploys.

- `VITE_*` keys are **public** (browser-safe).
- Everything without `VITE_` (`STRIPE_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_WEBHOOK_SECRET`,
  `STRIPE_CONNECT_CLIENT_ID`, `PLATFORM_FEE_RATE`) is **server-only** and used inside `netlify/functions/`.

See `.env.example` for the full list.

## Deploy (Netlify)

1. Push to your Git repo and connect it in Netlify.
2. Build is auto-detected from `netlify.toml` (`npm run build` → `dist`, functions in `netlify/functions`).
3. Add all secret env vars in the Netlify dashboard.
4. Point the `opentencor.ai` domain at the site.

## Notes

- `/api/*` is aliased to Netlify Functions (see `netlify.toml`).
- Platform fee (10%) is enforced **server-side** via `PLATFORM_FEE_RATE`; the value in `site.js` is for display only.
