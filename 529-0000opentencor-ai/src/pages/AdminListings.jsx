import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import AdminTable, { AdminTabs } from '../components/AdminTable.jsx'

const STATUS_STYLES = {
  active: 'border-signal/40 text-signal',
  paused: 'border-ember/40 text-ember',
  removed: 'border-line text-fog',
}

const FILTERS = ['all', 'active', 'paused', 'removed']

async function adminAction(type, payload) {
  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (!session) throw new Error('Session expired. Please sign in again.')
  const res = await fetch('/api/admin-actions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ type, payload }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Action failed.')
  return data
}

export default function AdminListings() {
  const [listings, setListings] = useState([])
  const [state, setState] = useState('loading')
  const [filter, setFilter] = useState('all')
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    let active = true
    ;(async () => {
      const { data, error } = await supabase
        .from('gpu_listings')
        .select('id, title, gpu_model, seller_id, price_per_hour, region, status, created_at')
        .order('created_at', { ascending: false })
      if (!active) return
      if (error) {
        setState('error')
        return
      }
      setListings(data || [])
      setState('ready')
    })()
    return () => {
      active = false
    }
  }, [])

  const rows = useMemo(
    () => (filter === 'all' ? listings : listings.filter((l) => l.status === filter)),
    [listings, filter]
  )

  async function run(type, listingId) {
    setActionError('')
    setBusyId(listingId)
    try {
      const { status } = await adminAction(type, { listingId })
      setListings((cur) => cur.map((l) => (l.id === listingId ? { ...l, status } : l)))
    } catch (e) {
      setActionError(e.message || 'Action failed.')
    } finally {
      setBusyId(null)
    }
  }

  const columns = [
    {
      key: 'title',
      header: 'Listing',
      render: (l) => (
        <div>
          <Link to={`/listing/${l.id}`} className="font-semibold text-snow hover:text-signal">
            {l.title}
          </Link>
          <div className="font-mono text-xs text-fog">
            {l.gpu_model} · {l.region || 'global'}
          </div>
        </div>
      ),
    },
    {
      key: 'price_per_hour',
      header: 'Rate',
      render: (l) => (
        <span className="font-mono text-mist">${Number(l.price_per_hour).toFixed(2)}/hr</span>
      ),
    },
    {
      key: 'seller_id',
      header: 'Seller',
      render: (l) => <span className="font-mono text-xs text-fog">{l.seller_id.slice(0, 8)}…</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (l) => <span className={`badge ${STATUS_STYLES[l.status] || ''}`}>{l.status}</span>,
    },
  ]

  const actions = (l) => (
    <div className="flex justify-end gap-2">
      <button
        type="button"
        disabled={busyId === l.id || l.status === 'active'}
        onClick={() => run('listing.approve', l.id)}
        className="btn-outline px-3 py-1.5 text-xs disabled:opacity-40"
      >
        Approve
      </button>
      <button
        type="button"
        disabled={busyId === l.id || l.status === 'paused'}
        onClick={() => run('listing.hide', l.id)}
        className="btn-ghost px-3 py-1.5 text-xs disabled:opacity-40"
      >
        Hide
      </button>
      <button
        type="button"
        disabled={busyId === l.id || l.status === 'removed'}
        onClick={() => run('listing.reject', l.id)}
        className="px-3 py-1.5 text-xs font-semibold text-ember disabled:opacity-40"
      >
        Reject
      </button>
    </div>
  )

  return (
    <section className="section pt-16">
      <div className="container-x">
        <p className="eyebrow">Admin</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Listings</h1>
        <AdminTabs />

        <div className="mt-8 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full border px-4 py-2 text-sm capitalize transition-colors ${
                filter === f ? 'border-signal text-signal' : 'border-line text-fog hover:text-mist'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {actionError && (
          <p className="mt-4 rounded-lg border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-ember">
            {actionError}
          </p>
        )}

        <AdminTable
          columns={columns}
          rows={rows}
          loading={state === 'loading'}
          error={state === 'error' ? 'Could not load listings.' : ''}
          empty="No listings in this category."
          actions={actions}
        />
      </div>
    </section>
  )
}
