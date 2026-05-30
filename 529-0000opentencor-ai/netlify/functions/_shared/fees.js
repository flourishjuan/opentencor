// ============================================================
//  Platform fee math — computed server-side in integer cents.
//  Driven by PLATFORM_FEE_PERCENT (e.g. "10" => 10%), so the fee
//  can never be tampered with from the client. Falls back to a
//  legacy PLATFORM_FEE_RATE (e.g. "0.10") if that's what is set.
// ============================================================

export const PLATFORM_FEE_RATE = (() => {
  const pct = parseFloat(process.env.PLATFORM_FEE_PERCENT ?? '')
  const fromPercent = Number.isFinite(pct) ? pct / 100 : NaN
  const legacy = parseFloat(process.env.PLATFORM_FEE_RATE ?? '')
  const candidates = [fromPercent, legacy, 0.1]
  const rate = candidates.find((r) => Number.isFinite(r) && r >= 0 && r < 1)
  return rate ?? 0.1
})()

export const PLATFORM_FEE_PERCENT_LABEL = `${Math.round(PLATFORM_FEE_RATE * 100)}%`

/**
 * Given a compute subtotal in cents, return the fee breakdown.
 *   buyer pays     -> totalCents
 *   platform keeps -> feeCents (Stripe application_fee_amount)
 *   seller earns   -> subtotalCents (their full hourly rate)
 */
export function computeFeesCents(subtotalCents) {
  const sub = Math.max(0, Math.round(subtotalCents))
  const feeCents = Math.round(sub * PLATFORM_FEE_RATE)
  return { subtotalCents: sub, feeCents, totalCents: sub + feeCents }
}

/** Compute the compute subtotal in cents from listing + booking inputs. */
export function subtotalCents({ pricePerHour, hours, gpuCount = 1 }) {
  return Math.round(Number(pricePerHour) * Number(hours) * Number(gpuCount) * 100)
}

/** Dollars (number, 2dp) from integer cents. */
export function toDollars(cents) {
  return Number((cents / 100).toFixed(2))
}

/** Integer cents from a dollars value stored in the DB. */
export function toCents(dollars) {
  return Math.round(Number(dollars) * 100)
}
