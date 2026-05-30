// ============================================================
//  POST /api/create-connect-onboarding-link
//
//  Returns a hosted Stripe Connect onboarding link for the
//  provider's existing connected account. Call
//  create-connect-account first.
//
//  Auth: Authorization: Bearer <supabase access token>
// ============================================================
import { stripe } from './_shared/stripe.js'
import { supabaseAdmin } from './_shared/supabaseAdmin.js'
import { json, error, getUserFromRequest, requireMethod } from './_shared/http.js'

const SITE_URL = process.env.VITE_SITE_URL || 'https://opentencor.ai'

export default async (req) => {
  const wrongMethod = requireMethod(req, 'POST')
  if (wrongMethod) return wrongMethod

  const user = await getUserFromRequest(req)
  if (!user) return error('Authentication required.', 401)

  const { data: sellerProfile } = await supabaseAdmin
    .from('seller_profiles')
    .select('stripe_connect_account_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!sellerProfile?.stripe_connect_account_id) {
    return error('No Stripe account yet. Create your provider account first.', 409)
  }

  try {
    const link = await stripe.accountLinks.create({
      account: sellerProfile.stripe_connect_account_id,
      refresh_url: `${SITE_URL}/seller/onboarding?onboarding=refresh`,
      return_url: `${SITE_URL}/seller/onboarding?onboarding=complete`,
      type: 'account_onboarding',
    })
    return json({ url: link.url })
  } catch (e) {
    console.error('[create-connect-onboarding-link]', e?.message)
    return error('Could not create the onboarding link. Please try again.', 502)
  }
}
