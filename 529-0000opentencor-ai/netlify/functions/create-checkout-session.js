// ============================================================
//  POST /api/create-checkout-session
//
//  Step 2 of renting. Given a pending booking owned by the buyer,
//  create a Stripe Checkout Session using a Connect destination
//  charge:
//    - buyer pays total (compute subtotal + 10% platform fee)
//    - platform keeps the fee (application_fee_amount)
//    - seller's Connect Express account receives the subtotal
//
//  Body: { bookingId: string }
//  Auth: Authorization: Bearer <supabase access token>
// ============================================================
import { stripe } from './_shared/stripe.js'
import { supabaseAdmin } from './_shared/supabaseAdmin.js'
import { json, error, getUserFromRequest, requireMethod } from './_shared/http.js'
import { toCents, PLATFORM_FEE_PERCENT_LABEL } from './_shared/fees.js'

const SITE_URL = process.env.VITE_SITE_URL || 'https://opentencor.ai'

export default async (req) => {
  const wrongMethod = requireMethod(req, 'POST')
  if (wrongMethod) return wrongMethod

  const user = await getUserFromRequest(req)
  if (!user) return error('Authentication required.', 401)

  let body
  try {
    body = await req.json()
  } catch {
    return error('Invalid JSON body.')
  }
  const { bookingId } = body
  if (!bookingId) return error('bookingId is required.')

  // Load booking and confirm the caller owns it.
  const { data: booking, error: bookingErr } = await supabaseAdmin
    .from('bookings')
    .select('id, buyer_id, seller_id, listing_id, hours, total_amount, platform_fee, seller_earnings, status')
    .eq('id', bookingId)
    .single()
  if (bookingErr || !booking) return error('Booking not found.', 404)
  if (booking.buyer_id !== user.id) return error('You cannot pay for this booking.', 403)
  if (booking.status !== 'pending') return error('This booking is no longer payable.', 409)

  // Listing (for line-item labels).
  const { data: listing } = await supabaseAdmin
    .from('gpu_listings')
    .select('title, gpu_model, gpu_count')
    .eq('id', booking.listing_id)
    .single()

  // Seller must be onboarded for payouts.
  const { data: seller, error: sellerErr } = await supabaseAdmin
    .from('seller_profiles')
    .select('stripe_connect_account_id, payout_enabled')
    .eq('user_id', booking.seller_id)
    .single()
  if (sellerErr || !seller?.stripe_connect_account_id || !seller.payout_enabled) {
    return error('This provider is not ready to accept bookings yet.', 409)
  }

  // Most recent pending payment row for this booking.
  const { data: payment } = await supabaseAdmin
    .from('payments')
    .select('id')
    .eq('booking_id', booking.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  const feeCents = toCents(booking.platform_fee)
  const subtotalCents = toCents(booking.seller_earnings)
  const hours = booking.hours

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      success_url: `${SITE_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/checkout/cancel`,
      client_reference_id: booking.id,
      customer_email: user.email || undefined,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: subtotalCents,
            product_data: {
              name: listing?.title || 'GPU compute rental',
              description: `${listing?.gpu_model || 'GPU'} · ${hours} hr${hours === 1 ? '' : 's'} · ${listing?.gpu_count || 1}x GPU`,
            },
          },
        },
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: feeCents,
            product_data: { name: `Platform fee (${PLATFORM_FEE_PERCENT_LABEL})` },
          },
        },
      ],
      payment_intent_data: {
        application_fee_amount: feeCents,
        transfer_data: { destination: seller.stripe_connect_account_id },
        metadata: {
          booking_id: booking.id,
          payment_id: payment?.id || '',
          buyer_id: booking.buyer_id,
          seller_id: booking.seller_id,
        },
      },
      metadata: { booking_id: booking.id, payment_id: payment?.id || '' },
    })

    if (payment?.id) {
      await supabaseAdmin
        .from('payments')
        .update({ stripe_checkout_session_id: session.id })
        .eq('id', payment.id)
    }

    return json({ url: session.url, sessionId: session.id })
  } catch (e) {
    console.error('[create-checkout-session]', e?.message)
    return error('Could not start checkout. Please try again.', 502)
  }
}
