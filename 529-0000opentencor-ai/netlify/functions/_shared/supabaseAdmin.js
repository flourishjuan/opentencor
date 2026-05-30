// ============================================================
//  Shared Supabase admin client (service role).
//  Bypasses RLS — used ONLY inside server-side Netlify Functions
//  to write financial rows (payments, payouts, booking totals).
//  The service role key must never reach the browser.
// ============================================================
import { createClient } from '@supabase/supabase-js'

// URL isn't secret, so reuse the public one if a server-only var isn't set.
const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error(
    '[OpenTencor] Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY for admin client.'
  )
}

export const supabaseAdmin = createClient(url || 'http://localhost', serviceKey || 'missing', {
  auth: { persistSession: false, autoRefreshToken: false },
})

export default supabaseAdmin
