// ============================================================
//  Shared Stripe client (server-side only).
//  STRIPE_SECRET_KEY lives in Netlify env vars — never in the
//  frontend bundle.
// ============================================================
import Stripe from 'stripe'

const key = process.env.STRIPE_SECRET_KEY

if (!key) {
  // Don't throw at import time (keeps cold starts debuggable); callers check.
  console.error('[OpenTencor] STRIPE_SECRET_KEY is not set.')
}

// apiVersion intentionally left unset so the SDK uses its pinned default,
// matching the installed stripe package version.
export const stripe = new Stripe(key || 'sk_missing', {
  appInfo: { name: 'OpenTencor AI', url: 'https://opentencor.ai' },
})

export default stripe
