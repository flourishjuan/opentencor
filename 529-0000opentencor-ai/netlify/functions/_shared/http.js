// ============================================================
//  Shared HTTP helpers for Netlify Functions (v2 / Web API).
// ============================================================
import { supabaseAdmin } from './supabaseAdmin.js'

const baseHeaders = {
  'content-type': 'application/json',
  'cache-control': 'no-store',
}

/** JSON response helper. */
export function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...baseHeaders, ...extraHeaders },
  })
}

/** Standard error response. */
export function error(message, status = 400) {
  return json({ error: message }, status)
}

/**
 * Validate the bearer token from the Authorization header and return the
 * authenticated Supabase user, or null if missing/invalid.
 */
export async function getUserFromRequest(req) {
  const header = req.headers.get('authorization') || ''
  const token = header.toLowerCase().startsWith('bearer ')
    ? header.slice(7).trim()
    : ''
  if (!token) return null
  const { data, error: err } = await supabaseAdmin.auth.getUser(token)
  if (err) return null
  return data.user ?? null
}

/** Reject anything that isn't the expected method (returns a Response or null). */
export function requireMethod(req, method) {
  if (req.method !== method) {
    return error(`Method not allowed. Use ${method}.`, 405)
  }
  return null
}
