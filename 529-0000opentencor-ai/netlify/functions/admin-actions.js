// ============================================================
//  POST /api/admin-actions
//
//  Privileged admin mutations. Verifies the caller is an admin
//  (server-side, via the service role), performs the action, and
//  writes an entry to admin_logs for every change.
//
//  Body: { type: string, payload: object }
//  Supported types:
//    listing.approve  -> gpu_listings.status = 'active'
//    listing.hide     -> gpu_listings.status = 'paused'
//    listing.reject   -> gpu_listings.status = 'removed'
//    support.close    -> support_messages.status = 'closed'
//    support.reopen   -> support_messages.status = 'open'
//
//  Auth: Authorization: Bearer <supabase access token>
// ============================================================
import { supabaseAdmin } from './_shared/supabaseAdmin.js'
import { json, error, getUserFromRequest, requireMethod } from './_shared/http.js'

const LISTING_STATUS = {
  'listing.approve': 'active',
  'listing.hide': 'paused',
  'listing.reject': 'removed',
}
const SUPPORT_STATUS = {
  'support.close': 'closed',
  'support.reopen': 'open',
}

async function audit(adminId, action, entityType, entityId, metadata) {
  await supabaseAdmin.from('admin_logs').insert({
    admin_id: adminId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    metadata: metadata || {},
  })
}

export default async (req) => {
  const wrongMethod = requireMethod(req, 'POST')
  if (wrongMethod) return wrongMethod

  const user = await getUserFromRequest(req)
  if (!user) return error('Authentication required.', 401)

  // Verify admin role server-side.
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  if (profile?.role !== 'admin') return error('Admin access required.', 403)

  let body
  try {
    body = await req.json()
  } catch {
    return error('Invalid JSON body.')
  }
  const { type, payload = {} } = body
  if (!type) return error('Action type is required.')

  // ---- Listing status changes ----
  if (type in LISTING_STATUS) {
    const { listingId } = payload
    if (!listingId) return error('listingId is required.')
    const status = LISTING_STATUS[type]

    const { data, error: e } = await supabaseAdmin
      .from('gpu_listings')
      .update({ status })
      .eq('id', listingId)
      .select('id, status')
      .single()
    if (e || !data) return error('Could not update the listing.', 500)

    await audit(user.id, type, 'gpu_listing', listingId, { status })
    return json({ ok: true, id: data.id, status: data.status })
  }

  // ---- Support message status changes ----
  if (type in SUPPORT_STATUS) {
    const { messageId } = payload
    if (!messageId) return error('messageId is required.')
    const status = SUPPORT_STATUS[type]

    const { data, error: e } = await supabaseAdmin
      .from('support_messages')
      .update({ status })
      .eq('id', messageId)
      .select('id, status')
      .single()
    if (e || !data) return error('Could not update the support message.', 500)

    await audit(user.id, type, 'support_message', messageId, { status })
    return json({ ok: true, id: data.id, status: data.status })
  }

  return error(`Unknown action type: ${type}`, 400)
}
