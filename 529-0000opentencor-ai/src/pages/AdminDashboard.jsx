import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import AdminStatsCard from '../components/AdminStatsCard.jsx'
import { AdminTabs } from '../components/AdminTable.jsx'

const usd = (n) =>
  `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export default function AdminDashboard() {
  const [state, setState] = useState('loading') // loading | ready | error
  const [m, setM] = useState(null)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const [profiles, listings, bookings, payments, payouts, support] = await Promise.all([
          supabase.from('profiles').select('id, role'),
          supabase.from('gpu_listings').select('id, status'),
          supabase.from('bookings').select('id, status'),
          supabase.from('payments').select('amount, platform_fee, status'),
          supabase.from('payouts').select('amount, status'),
          supabase.from('support_messages').select('id, status'),
        ])
        if (
          profiles.error ||
          listings.error ||
          bookings.error ||
          payments.error ||
          payouts.error ||
          support.error
        ) {
          throw new Error('query failed')
        }
        if (!active) return

        const paid = (payments.data || []).filter((p) => p.status === 'paid')
        const metrics = {
          users: profiles.data.length,
          buyers: profiles.data.filter((p) => p.role === 'buyer').length,
          sellers: profiles.data.filter((p) => p.role === 'seller').length,
          admins: profiles.data.filter((p) => p.role === 'admin').length,
          listings: listings.data.length,
          activeListings: listings.data.filter((l) => l.status === 'active').length,
          pausedListings: listings.data.filter((l) => l.status === 'paused').length,
          bookings: bookings.data.length,
          revenue: paid.reduce((s, p) => s + Number(p.platform_fee || 0), 0),
          gross: paid.reduce((s, p) => s + Number(p.amount || 0), 0),
          pendingPayouts: (payouts.data || [])
            .filter((p) => p.status === 'pending')
            .reduce((s, p) => s + Number(p.amount || 0), 0),
          paidPayouts: (payouts.data || [])
            .filter((p) => p.status === 'paid')
            .reduce((s, p) => s + Number(p.amount || 0), 0),
          openSupport: (support.data || []).filter((s) => s.status === 'open').length,
        }
        setM(metrics)
        setState('ready')
      } catch {
        if (active) setState('error')
      }
    })()
    return () => {
      active = false
    }
  }, [])

  return (
    <section className="section pt-16">
      <div className="container-x">
        <p className="eyebrow">Admin</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Platform overview</h1>
        <AdminTabs />

        {state === 'loading' && (
          <div className="mt-8 flex items-center gap-3 text-fog">
            <span className="h-2.5 w-2.5 animate-pulse-soft rounded-full bg-signal" />
            <span className="font-mono text-sm">Loading metrics…</span>
          </div>
        )}

        {state === 'error' && (
          <p className="mt-8 rounded-lg border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-ember">
            Could not load platform metrics. Please refresh.
          </p>
        )}

        {state === 'ready' && m && (
          <>
            {/* Revenue row */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <AdminStatsCard label="Platform revenue" value={usd(m.revenue)} sub="10% fees on paid orders" accent />
              <AdminStatsCard label="Gross processed" value={usd(m.gross)} sub="All paid payments" />
              <AdminStatsCard label="Paid to sellers" value={usd(m.paidPayouts)} sub="Settled payouts" />
              <AdminStatsCard label="Pending payouts" value={usd(m.pendingPayouts)} sub="Awaiting transfer" />
            </div>

            {/* Counts row */}
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <AdminStatsCard label="Users" value={m.users} sub={`${m.buyers} buyers · ${m.sellers} sellers`} />
              <AdminStatsCard label="Listings" value={m.listings} sub={`${m.activeListings} active · ${m.pausedListings} paused`} />
              <AdminStatsCard label="Bookings" value={m.bookings} />
              <AdminStatsCard label="Open support" value={m.openSupport} sub="Unresolved tickets" />
            </div>

            {/* Quick links */}
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['Manage users', '/admin/users', 'Buyers, sellers, admins'],
                ['Moderate listings', '/admin/listings', 'Approve, hide, reject'],
                ['Payments & payouts', '/admin/payments', 'Revenue and settlements'],
                ['Support inbox', '/admin/support', 'Respond to messages'],
              ].map(([title, to, sub]) => (
                <Link key={to} to={to} className="card card-hover p-6">
                  <h3 className="font-display text-lg font-bold text-snow">{title}</h3>
                  <p className="mt-2 text-sm text-fog">{sub}</p>
                  <span className="mt-4 inline-block text-sm text-signal">Open →</span>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
