// ============================================================
//  OpenTencor AI — client Stripe actions
//
//  Thin wrappers over the Netlify Functions API. They attach the
//  signed-in user's access token and never touch secret keys.
//  All Stripe secrets stay server-side.
// ============================================================
import { supabase } from './supabaseClient.js'
import siteConfig from '../config/site.js'

const API = siteConfig.api.base // '/api'

async function authedPost(path, body) {
  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (!session) throw new Error('Please sign in to continue.')

  const res = await fetch(path, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify(body || {}),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Request failed. Please try again.')
  return data
}

// ---- Renting (buyer) --------------------------------------

/** Create a pending booking. Returns { bookingId, total, ... }. */
export function createBooking(listingId, hours) {
  return authedPost(`${API}/create-booking`, { listingId, hours })
}

/** Create a Stripe Checkout Session for a booking. Returns { url }. */
export function createCheckoutSession(bookingId) {
  return authedPost(`${API}/create-checkout-session`, { bookingId })
}

/**
 * Full rent flow: create booking -> create checkout session ->
 * redirect to Stripe. Throws on error (caller shows the message).
 */
export async function rentGpu(listingId, hours) {
  const { bookingId } = await createBooking(listingId, hours)
  const { url } = await createCheckoutSession(bookingId)
  if (url) window.location.assign(url)
  return url
}

// ---- Provider onboarding (seller) -------------------------

/** Create (or fetch) the provider's Connect account. */
export function createConnectAccount() {
  return authedPost(`${API}/create-connect-account`, {})
}

/** Get a hosted onboarding link for the provider's Connect account. */
export function createOnboardingLink() {
  return authedPost(`${API}/create-connect-onboarding-link`, {})
}

/**
 * Full onboarding flow: ensure a Connect account exists, then get an
 * onboarding link and redirect to Stripe.
 */
export async function startProviderOnboarding() {
  await createConnectAccount()
  const { url } = await createOnboardingLink()
  if (url) window.location.assign(url)
  return url
}

export default {
  createBooking,
  createCheckoutSession,
  rentGpu,
  createConnectAccount,
  createOnboardingLink,
  startProviderOnboarding,
}
