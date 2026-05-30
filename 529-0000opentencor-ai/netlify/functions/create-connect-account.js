// ============================================================
//  POST /api/create-connect-account
//
//  Creates (or returns) a Stripe Connect Express account for a
//  provider and stores its id on the seller_profile. Does NOT
//  generate the onboarding link — call create-connect-onboarding-link
//  next.
//
//  Auth: Authorization: Bearer <supabase access token>
// ============================================================
import { stripe } from './_shared/stripe.js'
import { supabaseAdmin } from './_shared/supabaseAdmin.js'
import { json, error, getUserFromRequest, requireMethod } from './_shared/http.js'

export default async (req) => {
  const wrongMethod = requireMethod(req, 'POST')
  if (wrongMethod) return wrongMethod

  const user = await getUserFromRequest(req)
  if (!user) return error('Authentication required.', 401)

  // Ensure a profile exists.
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('id', user.id)
    .single()
  if (!profile) return error('Profile not found.', 404)

  // Ensure a seller_profile row exists.
  let { data: sellerProfile } = await supabaseAdmin
    .from('seller_profiles')
    .select('id, stripe_connect_account_id, payout_enabled')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!sellerProfile) {
    const { data: created, error: createErr } = await supabaseAdmin
      .from('seller_profiles')
      .insert({ user_id: user.id })
      .select('id, stripe_connect_account_id, payout_enabled')
      .single()
    if (createErr) return error('Could not create provider profile.', 500)
    sellerProfile = created
  }

  // Reuse an existing connected account if present.
  if (sellerProfile.stripe_connect_account_id) {
    return json({
      accountId: sellerProfile.stripe_connect_account_id,
      payoutEnabled: Boolean(sellerProfile.payout_enabled),
    })
  }

  try {
    const account = await stripe.accounts.create({
      type: 'express',
      email: user.email || undefined,
      capabilities: { transfers: { requested: true } },
      business_profile: {
        name: 'OpenTencor AI provider',
        product_description: 'GPU compute rental on OpenTencor AI.',
      },
      metadata: { user_id: user.id },
    })

    await supabaseAdmin
      .from('seller_profiles')
      .update({ stripe_connect_account_id: account.id })
      .eq('id', sellerProfile.id)

    return json({ accountId: account.id, payoutEnabled: false })
  } catch (e) {
    console.error('[create-connect-account]', e?.message)
    return error('Could not create your Stripe account. Please try again.', 502)
  }
}
