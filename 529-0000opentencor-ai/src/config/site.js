// ============================================================
//  OpenTencor AI — Central site configuration
//
//  This is the SINGLE source of truth for non-secret config.
//  - Business info, branding, public URLs, fee display, routes.
//  - SECRETS DO NOT BELONG HERE. They live in environment variables
//    (see .env.example) and are read by code in src/lib/ and
//    netlify/functions/.
//
//  Anything read with import.meta.env.VITE_* is a public value that
//  Vite inlines into the browser bundle at build time.
// ============================================================

export const siteConfig = {
  // --- Brand -------------------------------------------------
  name: 'OpenTencor AI',
  shortName: 'OpenTencor',
  tagline: 'Rent GPU compute. Earn from idle GPUs.',
  description:
    'OpenTencor AI is a marketplace for renting GPU compute on demand and earning by listing your own GPUs.',
  domain: 'opentencor.ai',
  url: 'https://opentencor.ai',

  // --- Company / legal --------------------------------------
  company: {
    legalName: 'FlourishAIHR Inc',
    email: 'Victoria@flourishaihr.com',
    phone: '4083964061',
    phoneDisplay: '(408) 396-4061',
  },

  // --- Marketplace economics --------------------------------
  // NOTE: this value is for DISPLAY ONLY (e.g. "We take 10%").
  // The fee that is actually charged is computed server-side in
  // Netlify Functions using PLATFORM_FEE_RATE so it cannot be
  // manipulated from the browser.
  fees: {
    platformFeeRate: 0.1, // 10%
    platformFeePercentLabel: '10%',
    currency: 'usd',
  },

  // --- Monetization -----------------------------------------
  ads: {
    adsensePublisherId: 'ca-pub-1401923256547037',
  },

  // --- Public env values (safe in the browser) --------------
  // Defined in .env / Netlify env. See .env.example.
  env: {
    supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
    supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
    stripePublishableKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY,
    siteUrl: import.meta.env.VITE_SITE_URL || 'https://opentencor.ai',
  },

  // --- API surface (Netlify Functions via /api alias) -------
  // Maps to netlify.toml redirect: /api/* -> /.netlify/functions/:splat
  api: {
    base: '/api',
    routes: {
      createCheckoutSession: '/api/create-checkout-session',
      stripeWebhook: '/api/stripe-webhook',
    },
  },

  // --- Client-side routes -----------------------------------
  routes: {
    home: '/',
    marketplace: '/marketplace',
    listGpu: '/list-gpu',
    dashboard: '/dashboard',
    login: '/login',
    signup: '/signup',
    checkoutSuccess: '/checkout/success',
    checkoutCancel: '/checkout/cancel',
  },

  // --- Social / contact links (placeholders for Phase 1) ----
  links: {
    support: 'mailto:Victoria@flourishaihr.com',
    twitter: '',
    github: '',
  },
}

export default siteConfig
