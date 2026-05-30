import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import { signOut } from '../lib/auth.js'

const STATUS_STYLES = {
  pending: 'border-ember/40 text-ember',
  active: 'border-signal/40 text-signal',
  completed: 'border-line-2 text-mist',
  cancelled: 'border-line text-fog',
}

function fmtDate(s) {
  try {
    return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return ''
  }
}

export default function BuyerDashboard() {
  const { user, profile } = useOutletContext()
  const [orders, setOrders] = useState([])
  const [state, setState] = useState('loading') // loading | ready | error

  useEffect(() => {
    let active = true
    ;(async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select(
          'id, hours, hourly_rate, total_amount, platform_fee, status, created_at, gpu_listings(title, gpu_model, region)'
        )
        .eq('buyer_id', user.id)
        .order('created_at', { ascending: false })
      if (!active) return
      if (error) {
        setState('error')
        return
      }
      setOrders(data || [])
      setState('ready')
    })()
    return () => {
      active = false
    }
  }, [user.id])

  return (
    <section className="section pt-16">
      <div className="container-x">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Buyer dashboard</p>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
              Welcome{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}
            </h1>
            <p className="mt-2 text-fog">Your GPU rentals and order history.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/marketplace" className="btn-primary">
              Rent more compute
            </Link>
            <button type="button" onClick={() => signOut()} className="btn-outline">
              Sign out
            </button>
          </div>
        </div>

        {/* Orders */}
        <div className="mt-12">
          <h2 className="text-lg font-bold">Your orders</h2>

          {state === 'loading' && (
            <div className="mt-6 flex items-center gap-3 text-fog">
              <span className="h-2.5 w-2.5 animate-pulse-soft rounded-full bg-signal" />
              <span className="font-mono text-sm">Loading orders…</span>
            </div>
          )}

          {state === 'error' && (
            <p className="mt-6 rounded-lg border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-ember">
              We couldn&apos;t load your orders. Please refresh and try again.
            </p>
          )}

          {state === 'ready' && orders.length === 0 && (
            <div className="card mt-6 p-12 text-center">
              <h3 className="text-xl font-bold">No rentals yet</h3>
              <p className="mx-auto mt-3 max-w-sm text-fog">
                When you book a GPU it will show up here. Browse the marketplace to get started.
              </p>
              <Link to="/marketplace" className="btn-primary mt-7">
                Browse GPUs
              </Link>
            </div>
          )}

          {state === 'ready' && orders.length > 0 && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-line">
              <table className="w-full text-left text-sm">
                <thead className="bg-ink-2 font-mono text-xs uppercase tracking-wider text-fog">
                  <tr>
                    <th className="px-5 py-3">GPU</th>
                    <th className="px-5 py-3">Hours</th>
                    <th className="px-5 py-3">Total</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="hidden px-5 py-3 sm:table-cell">Ordered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {orders.map((o) => (
                    <tr key={o.id} className="bg-ink/40">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-snow">
                          {o.gpu_listings?.title || 'GPU rental'}
                        </div>
                        <div className="font-mono text-xs text-fog">
                          {o.gpu_listings?.gpu_model} · {o.gpu_listings?.region}
                        </div>
                      </td>
                      <td className="px-5 py-4 font-mono text-mist">{o.hours}</td>
                      <td className="px-5 py-4 font-mono text-mist">
                        ${Number(o.total_amount).toFixed(2)}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`badge ${STATUS_STYLES[o.status] || ''}`}>{o.status}</span>
                      </td>
                      <td className="hidden px-5 py-4 font-mono text-xs text-fog sm:table-cell">
                        {fmtDate(o.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
