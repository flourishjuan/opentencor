import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import AdminTable, { AdminTabs } from '../components/AdminTable.jsx'
import AdminStatsCard from '../components/AdminStatsCard.jsx'

const usd = (n) =>
  `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

function fmtDate(s) {
  try {
    return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  } catch {
    return ''
  }
}

const PAYMENT_STATUS = {
  paid: 'border-signal/40 text-signal',
  pending: 'border-ember/40 text-ember',
  failed: 'border-ember/40 text-ember',
  refunded: 'border-line text-fog',
}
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

export default function AdminPayments() {
  const [payments, setPayments] = useState([])
  const [bookings, setBookings] = useState([])
  const [payouts, setPayouts] = useState([])
  const [state, setState] = useState('loading')

  useEffect(() => {
    let active = true
    ;(async () => {
      const [pm, bk, po] = await Promise.all([
        supabase
          .from('payments')
          .select('id, amount, platform_fee, status, currency, created_at')
          .order('created_at', { ascending: false }),
        supabase
          .from('bookings')
          .select('id, hours, total_amount, platform_fee, seller_earnings, status, created_at')
          .order('created_at', { ascending: false }),
        supabase
          .from('payouts')
          .select('id, amount, status, stripe_transfer_id, created_at')
          .order('created_at', { ascending: false }),
      ])
      if (!active) return
      if (pm.error || bk.error || po.error) {
        setState('error')
        return
      }
      setPayments(pm.data || [])
      setBookings(bk.data || [])
      setPayouts(po.data || [])
      setState('ready')
    })()
    return () => {
      active = false
    }
  }, [])

  const paid = payments.filter((p) => p.status === 'paid')
  const revenue = paid.reduce((s, p) => s + Number(p.platform_fee || 0), 0)
  const gross = paid.reduce((s, p) => s + Number(p.amount || 0), 0)
  const pendingPayouts = payouts
    .filter((p) => p.status === 'pending')
    .reduce((s, p) => s + Number(p.amount || 0), 0)

  const err = state === 'error' ? 'Could not load financial records.' : ''
  const loading = state === 'loading'

  return (
    <section className="section pt-16">
      <div className="container-x">
        <p className="eyebrow">Admin</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Payments &amp; payouts</h1>
        <AdminTabs />

        {state === 'ready' && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatsCard label="Platform revenue" value={usd(revenue)} sub="10% fees collected" accent />
            <AdminStatsCard label="Gross processed" value={usd(gross)} sub="Paid payments" />
            <AdminStatsCard label="Pending payouts" value={usd(pendingPayouts)} sub="Awaiting transfer" />
            <AdminStatsCard label="Transactions" value={payments.length} sub={`${paid.length} paid`} />
          </div>
        )}

        {/* Bookings */}
        <h2 className="mt-12 text-lg font-bold">Bookings</h2>
        <AdminTable
          loading={loading}
          error={err}
          empty="No bookings yet."
          rows={bookings}
          columns={[
            { key: 'id', header: 'Booking', render: (b) => <span className="font-mono text-xs text-fog">{b.id.slice(0, 8)}…</span> },
            { key: 'hours', header: 'Hours', render: (b) => <span className="font-mono text-mist">{b.hours}</span> },
            { key: 'total_amount', header: 'Total', render: (b) => <span className="font-mono text-mist">{usd(b.total_amount)}</span> },
            { key: 'seller_earnings', header: 'Seller earns', render: (b) => <span className="font-mono text-mist">{usd(b.seller_earnings)}</span> },
            { key: 'status', header: 'Status', render: (b) => <span className={`badge ${BOOKING_STATUS[b.status] || ''}`}>{b.status}</span> },
            { key: 'created_at', header: 'Date', render: (b) => <span className="font-mono text-xs text-fog">{fmtDate(b.created_at)}</span> },
          ]}
        />

        {/* Payments */}
        <h2 className="mt-12 text-lg font-bold">Payments</h2>
        <AdminTable
          loading={loading}
          error={err}
          empty="No payments yet."
          rows={payments}
          columns={[
            { key: 'id', header: 'Payment', render: (p) => <span className="font-mono text-xs text-fog">{p.id.slice(0, 8)}…</span> },
            { key: 'amount', header: 'Amount', render: (p) => <span className="font-mono text-mist">{usd(p.amount)}</span> },
            { key: 'platform_fee', header: 'Platform fee', render: (p) => <span className="font-mono text-signal">{usd(p.platform_fee)}</span> },
            { key: 'status', header: 'Status', render: (p) => <span className={`badge ${PAYMENT_STATUS[p.status] || ''}`}>{p.status}</span> },
            { key: 'created_at', header: 'Date', render: (p) => <span className="font-mono text-xs text-fog">{fmtDate(p.created_at)}</span> },
          ]}
        />

        {/* Payouts */}
        <h2 className="mt-12 text-lg font-bold">Seller payouts</h2>
        <AdminTable
          loading={loading}
          error={err}
          empty="No payouts yet."
          rows={payouts}
          columns={[
            { key: 'id', header: 'Payout', render: (p) => <span className="font-mono text-xs text-fog">{p.id.slice(0, 8)}…</span> },
            { key: 'amount', header: 'Amount', render: (p) => <span className="font-mono text-mist">{usd(p.amount)}</span> },
            { key: 'stripe_transfer_id', header: 'Transfer', render: (p) => <span className="font-mono text-xs text-fog">{p.stripe_transfer_id ? `${p.stripe_transfer_id.slice(0, 12)}…` : '—'}</span> },
            { key: 'status', header: 'Status', render: (p) => <span className={`badge ${PAYOUT_STATUS[p.status] || ''}`}>{p.status}</span> },
            { key: 'created_at', header: 'Date', render: (p) => <span className="font-mono text-xs text-fog">{fmtDate(p.created_at)}</span> },
          ]}
        />
      </div>
    </section>
  )
}
