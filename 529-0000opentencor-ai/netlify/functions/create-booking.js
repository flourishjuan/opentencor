// ============================================================
//  POST /api/create-booking
//
//  Step 1 of renting. The SERVER computes the price from the
//  database (never trusts the client), then records a pending
//  booking + payment. Returns the booking id used by
//  create-checkout-session.
//
//  Body: { listingId: string, hours: number }
//  Auth: Authorization: Bearer <supabase access token>
// ============================================================
import { supabaseAdmin } from './_shared/supabaseAdmin.js'
import { json, error, getUserFromRequest, requireMethod } from './_shared/http.js'
import { subtotalCents, computeFeesCents, toDollars } from './_shared/fees.js'

const MAX_HOURS = 8760 // one year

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
  const { listingId } = body
  const hours = Number(body.hours)
  if (!listingId) return error('listingId is required.')
  if (!Number.isFinite(hours) || hours <= 0 || hours > MAX_HOURS) {
    return error('hours must be a positive number.')
  }

  // Authoritative listing data.
  const { data: listing, error: listingErr } = await supabaseAdmin
    .from('gpu_listings')
    .select('id, seller_id, gpu_count, price_per_hour, status')
    .eq('id', listingId)
    .single()
  if (listingErr || !listing) return error('Listing not found.', 404)
  if (listing.status !== 'active') return error('This listing is not available.', 409)
  if (listing.seller_id === user.id) return error('You cannot rent your own listing.', 409)

  // Server-side fee math.
  const sub = subtotalCents({
    pricePerHour: listing.price_per_hour,
    hours,
    gpuCount: listing.gpu_count,
  })
  const { subtotalCents: subC, feeCents, totalCents } = computeFeesCents(sub)

  const { data: booking, error: bookingErr } = await supabaseAdmin
    .from('bookings')
    .insert({
      buyer_id: user.id,
      seller_id: listing.seller_id,
      listing_id: listing.id,
      hours,
      hourly_rate: listing.price_per_hour,
      total_amount: toDollars(totalCents),
      platform_fee: toDollars(feeCents),
      seller_earnings: toDollars(subC),
      status: 'pending',
    })
    .select('id')
    .single()
  if (bookingErr) return error('Could not create booking.', 500)

  const { data: payment, error: paymentErr } = await supabaseAdmin
    .from('payments')
    .insert({
      booking_id: booking.id,
      buyer_id: user.id,
      amount: toDollars(totalCents),
      platform_fee: toDollars(feeCents),
      currency: 'usd',
      status: 'pending',
    })
    .select('id')
    .single()
  if (paymentErr) return error('Could not create payment record.', 500)

  return json({
    bookingId: booking.id,
    paymentId: payment.id,
    subtotal: toDollars(subC),
    platformFee: toDollars(feeCents),
    total: toDollars(totalCents),
  })
}
