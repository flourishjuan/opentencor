import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import AdminTable, { AdminTabs } from '../components/AdminTable.jsx'

const ROLE_STYLES = {
  admin: 'border-signal/40 text-signal',
  seller: 'border-signal/40 text-signal',
  buyer: 'border-line-2 text-mist',
}

const FILTERS = [
  { key: 'all', label: 'All users' },
  { key: 'buyer', label: 'Buyers' },
  { key: 'seller', label: 'Sellers' },
  { key: 'admin', label: 'Admins' },
]

function fmtDate(s) {
  try {
    return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return ''
  }
}

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [state, setState] = useState('loading')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    let active = true
    ;(async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, full_name, role, created_at')
        .order('created_at', { ascending: false })
      if (!active) return
      if (error) {
        setState('error')
        return
      }
      setUsers(data || [])
      setState('ready')
    })()
    return () => {
      active = false
    }
  }, [])

  const rows = useMemo(
    () => (filter === 'all' ? users : users.filter((u) => u.role === filter)),
    [users, filter]
  )

  const columns = [
    {
      key: 'full_name',
      header: 'Name',
      render: (u) => (
        <div>
          <div className="font-semibold text-snow">{u.full_name || '—'}</div>
          <div className="font-mono text-xs text-fog">{u.id.slice(0, 8)}…</div>
        </div>
      ),
    },
    { key: 'email', header: 'Email', render: (u) => <span className="text-mist">{u.email}</span> },
    {
      key: 'role',
      header: 'Role',
      render: (u) => <span className={`badge ${ROLE_STYLES[u.role] || ''}`}>{u.role}</span>,
    },
    {
      key: 'created_at',
      header: 'Joined',
      render: (u) => <span className="font-mono text-xs text-fog">{fmtDate(u.created_at)}</span>,
    },
  ]

  return (
    <section className="section pt-16">
      <div className="container-x">
        <p className="eyebrow">Admin</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Users</h1>
        <AdminTabs />

        <div className="mt-8 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                filter === f.key
                  ? 'border-signal text-signal'
                  : 'border-line text-fog hover:text-mist'
              }`}
            >
              {f.label}
            </button>
          ))}
          {state === 'ready' && (
            <span className="ml-auto self-center font-mono text-xs text-fog">
              {rows.length} {rows.length === 1 ? 'user' : 'users'}
            </span>
          )}
        </div>

        <AdminTable
          columns={columns}
          rows={rows}
          loading={state === 'loading'}
          error={state === 'error' ? 'Could not load users.' : ''}
          empty="No users in this category yet."
        />
      </div>
    </section>
  )
}
