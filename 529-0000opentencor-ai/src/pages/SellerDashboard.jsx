import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import { signOut } from '../lib/auth.js'
import GPUCard from '../components/GPUCard.jsx'

const BOOKING_STATUS = {
  pending: 'border-ember/40 text-ember',
  active: 'border-signal/40 text-signal',
  completed: 'border-line-2 text-mist',
  cancelled: 'border-line text-fog',
}
const PAYOUT_STATUS = {
  paid: 'border-signal/40 text-signal',
  pending: 'border-ember/40 text-ember',
  failed: 'border-ember/40 text-ember',
}

function fmtDate(s) {
  try {
    return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  } catch {
    return ''
  }
}

export default function SellerDashboard() {
  const { user, profile } = useOutletContext()

  const [sellerProfile, setSellerProfile] = useState(null)
  const [listings, setListings] = useState([])
  const [requests, setRequests] = useState([])
  const [payouts, setPayouts] = useState([])
  const [state, setState] = useState('loading') // loading | ready | error
  const [busyId, setBusyId] = useState(null)

  async function loadAll() {
    setState('loading')
    const [sp, ls, bk, po] = await Promise.all([
      supabase
        .from('seller_profiles')
        .select('business_name, stripe_connect_account_id, payout_enabled')
        .eq('user_id', user.id)
        .maybeSingle(),
      supabase
        .from('gpu_listings')
        .select('id, title, gpu_model, gpu_count, vram_gb, price_per_hour, region, specs, status')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('bookings')
        .select('id, hours, total_amount, seller_earnings, status, created_at, gpu_listings(title)')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('payouts')
        .select('id, amount, status, created_at')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false }),
    ])

    if (sp.error || ls.error || bk.error || po.error) {
      setState('error')
      return
    }
    setSellerProfile(sp.data)
    setListings(ls.data || [])
    setRequests(bk.data || [])
    setPayouts(po.data || [])
    setState('ready')
  }

  useEffect(() => {
    let active = true
    loadAll().catch(() => active && setState('error'))
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id])

  async function togglePause(listing) {
    setBusyId(listing.id)
    const next = listing.status === 'active' ? 'paused' : 'active'
    const { error } = await supabase
      .from('gpu_listings')
      .update({ status: next })
      .eq('id', listing.id)
    if (!error) {
      setListings((cur) => cur.map((l) => (l.id === listing.id ? { ...l, status: next } : l)))
    }
    setBusyId(null)
  }

  const onboarded = sellerProfile?.payout_enabled
  const totalEarned = payouts
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + Number(p.amount), 0)

  return (
    <section className="section pt-16">
      <div className="container-x">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Provider dashboard</p>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
              {sellerProfile?.business_name ||
                profile?.full_name ||
                'Your provider account'}
            </h1>
            <p className="mt-2 text-fog">Manage listings, requests, and payouts.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/seller/listings/new" className="btn-primary">
              New listing
            </Link>
            <button type="button" onClick={() => signOut()} className="btn-outline">
              Sign out
            </button>
          </div>
        </div>

        {/* Onboarding banner */}
        {state === 'ready' && !onboarded && (
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-ember/40 bg-ember/[0.07] p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-bold text-snow">Finish provider setup</h2>
              <p className="mt-1 text-sm text-mist">
                Connect Stripe to receive payouts. Listings won&apos;t accept bookings until payouts
                are enabled.
              </p>
            </div>
            <Link to="/seller/onboarding" className="btn-primary flex-none">
              Complete onboarding
            </Link>
          </div>
        )}

        {/* Summary stats */}
        {state === 'ready' && (
          <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
            {[
              ['Listings', listings.length],
              ['Active', listings.filter((l) => l.status === 'active').length],
              ['Requests', requests.length],
              ['Earned', `$${totalEarned.toFixed(2)}`],
            ].map(([label, value]) => (
              <div key={label} className="bg-ink-2 px-5 py-6">
                <div className="font-display text-2xl font-bold text-snow">{value}</div>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-fog">
                  {label}
                </div>
              </div>
            ))}
          </div>
        )}

        {state === 'loading' && (
          <div className="mt-10 flex items-center gap-3 text-fog">
            <span className="h-2.5 w-2.5 animate-pulse-soft rounded-full bg-signal" />
            <span className="font-mono text-sm">Loading your dashboard…</span>
          </div>
        )}

        {state === 'error' && (
          <p className="mt-10 rounded-lg border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-ember">
            Could not load your dashboard. Please refresh and try again.
          </p>
        )}

        {state === 'ready' && (
          <>
            {/* Listings */}
            <div className="mt-14">
              <h2 className="text-lg font-bold">Your listings</h2>
              {listings.length === 0 ? (
                <div className="card mt-6 p-12 text-center">
                  <h3 className="text-xl font-bold">No listings yet</h3>
                  <p className="mx-auto mt-3 max-w-sm text-fog">
                    Create your first GPU listing to start receiving rental requests.
                  </p>
                  <Link to="/seller/listings/new" className="btn-primary mt-7">
                    Create a listing
                  </Link>
                </div>
              ) : (
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {listings.map((l) => (
                    <GPUCard key={l.id} listing={l} showStatus>
                      <Link
                        to={`/seller/listings/${l.id}/edit`}
                        className="btn-outline px-4 py-2 text-xs"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => togglePause(l)}
                        disabled={busyId === l.id || l.status === 'removed'}
                        className="btn-ghost px-4 py-2 text-xs"
                      >
                        {busyId === l.id
                          ? '…'
                          : l.status === 'active'
                            ? 'Pause'
                            : 'Activate'}
                      </button>
                    </GPUCard>
                  ))}
                </div>
              )}
            </div>

            {/* Rental requests */}
            <div className="mt-14">
              <h2 className="text-lg font-bold">Rental requests</h2>
              {requests.length === 0 ? (
                <div className="card mt-6 p-10 text-center text-fog">
                  No rental requests yet. They&apos;ll appear here as buyers book your GPUs.
                </div>
              ) : (
                <div className="mt-6 overflow-hidden rounded-2xl border border-line">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-ink-2 font-mono text-xs uppercase tracking-wider text-fog">
                      <tr>
                        <th className="px-5 py-3">Listing</th>
                        <th className="px-5 py-3">Hours</th>
                        <th className="px-5 py-3">Your earnings</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="hidden px-5 py-3 sm:table-cell">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {requests.map((r) => (
                        <tr key={r.id} className="bg-ink/40">
                          <td className="px-5 py-4 font-semibold text-snow">
                            {r.gpu_listings?.title || 'GPU rental'}
                          </td>
                          <td className="px-5 py-4 font-mono text-mist">{r.hours}</td>
                          <td className="px-5 py-4 font-mono text-mist">
                            ${Number(r.seller_earnings).toFixed(2)}
                          </td>
                          <td className="px-5 py-4">
                            <span className={`badge ${BOOKING_STATUS[r.status] || ''}`}>
                              {r.status}
                            </span>
                          </td>
                          <td className="hidden px-5 py-4 font-mono text-xs text-fog sm:table-cell">
                            {fmtDate(r.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Payouts */}
            <div className="mt-14">
              <h2 className="text-lg font-bold">Payouts</h2>
              {payouts.length === 0 ? (
                <div className="card mt-6 p-10 text-center text-fog">
                  No payouts yet. Completed rentals settle to your connected Stripe account.
                </div>
              ) : (
                <div className="mt-6 overflow-hidden rounded-2xl border border-line">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-ink-2 font-mono text-xs uppercase tracking-wider text-fog">
                      <tr>
                        <th className="px-5 py-3">Amount</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="hidden px-5 py-3 sm:table-cell">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {payouts.map((p) => (
                        <tr key={p.id} className="bg-ink/40">
                          <td className="px-5 py-4 font-mono text-mist">
                            ${Number(p.amount).toFixed(2)}
                          </td>
                          <td className="px-5 py-4">
                            <span className={`badge ${PAYOUT_STATUS[p.status] || ''}`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="hidden px-5 py-4 font-mono text-xs text-fog sm:table-cell">
                            {fmtDate(p.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
