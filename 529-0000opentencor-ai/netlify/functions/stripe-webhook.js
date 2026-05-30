// ============================================================
//  POST /api/stripe-webhook
//
//  Verifies the Stripe signature against STRIPE_WEBHOOK_SECRET and
//  updates Supabase. Source of truth for payment/payout status.
//
//  Handled events:
//    checkout.session.completed    -> payment paid, booking active, payout recorded
//    payment_intent.payment_failed -> payment failed, booking cancelled
//    charge.refunded               -> payment refunded
//    account.updated               -> provider payout_enabled flag
//
//  Requires the RAW request body for signature verification —
//  req.text() provides it (Netlify v2 does not pre-parse the body).
// ============================================================
import { stripe } from './_shared/stripe.js'
import { supabaseAdmin } from './_shared/supabaseAdmin.js'

const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  const signature = req.headers.get('stripe-signature')
  const rawBody = await req.text()

  let event
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, WEBHOOK_SECRET)
  } catch (e) {
    console.error('[stripe-webhook] signature verification failed:', e?.message)
    return new Response('Invalid signature', { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object)
        break
      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object)
        break
      case 'charge.refunded':
        await handleRefund(event.data.object)
        break
      case 'account.updated':
        await handleAccountUpdated(event.data.object)
        break
      default:
        break
    }
  } catch (e) {
    console.error(`[stripe-webhook] error handling ${event.type}:`, e?.message)
    return new Response('Handler error', { status: 500 }) // tells Stripe to retry
  }

  return new Response(JSON.stringify({ received: true }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

async function handleCheckoutCompleted(session) {
  const bookingId = session.metadata?.booking_id
  const paymentId = session.metadata?.payment_id
  if (!bookingId) return

  // Resolve the payment intent + charge to capture IDs and the
  // auto-created transfer to the connected account.
  const paymentIntentId = session.payment_intent
  let transferId = null
  if (paymentIntentId) {
    const pi = await stripe.paymentIntents.retrieve(paymentIntentId, {
      expand: ['latest_charge'],
    })
    const charge = pi.latest_charge
    if (charge && typeof charge === 'object') transferId = charge.transfer || null
  }

  if (paymentId) {
    await supabaseAdmin
      .from('payments')
      .update({ status: 'paid', stripe_payment_intent_id: paymentIntentId })
      .eq('id', paymentId)
  } else {
    await supabaseAdmin
      .from('payments')
      .update({ status: 'paid', stripe_payment_intent_id: paymentIntentId })
      .eq('booking_id', bookingId)
  }

  await supabaseAdmin.from('bookings').update({ status: 'active' }).eq('id', bookingId)

  // Record the payout for our ledger (idempotent on booking_id).
  const { data: booking } = await supabaseAdmin
    .from('bookings')
    .select('seller_id, seller_earnings')
    .eq('id', bookingId)
    .single()

  if (booking) {
    const { data: existing } = await supabaseAdmin
      .from('payouts')
      .select('id')
      .eq('booking_id', bookingId)
      .maybeSingle()

    if (!existing) {
      await supabaseAdmin.from('payouts').insert({
        seller_id: booking.seller_id,
        booking_id: bookingId,
        stripe_transfer_id: transferId,
        amount: booking.seller_earnings,
        currency: 'usd',
        status: transferId ? 'paid' : 'pending',
      })
    }
  }
}

async function handlePaymentFailed(paymentIntent) {
  const bookingId = paymentIntent.metadata?.booking_id
  const paymentId = paymentIntent.metadata?.payment_id
  if (paymentId) {
    await supabaseAdmin.from('payments').update({ status: 'failed' }).eq('id', paymentId)
  }
  if (bookingId) {
    await supabaseAdmin.from('bookings').update({ status: 'cancelled' }).eq('id', bookingId)
  }
}

async function handleRefund(charge) {
  const paymentIntentId = charge.payment_intent
  if (!paymentIntentId) return
  await supabaseAdmin
    .from('payments')
    .update({ status: 'refunded' })
    .eq('stripe_payment_intent_id', paymentIntentId)
}

async function handleAccountUpdated(account) {
  const enabled = Boolean(account.charges_enabled && account.payouts_enabled)
  await supabaseAdmin
    .from('seller_profiles')
    .update({ payout_enabled: enabled })
    .eq('stripe_connect_account_id', account.id)
}
