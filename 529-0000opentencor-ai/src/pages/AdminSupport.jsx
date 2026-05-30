import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import AdminTable, { AdminTabs } from '../components/AdminTable.jsx'

const STATUS_STYLES = {
  open: 'border-ember/40 text-ember',
  closed: 'border-line text-fog',
}
const FILTERS = ['all', 'open', 'closed']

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

function fmtDate(s) {
  try {
    return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return ''
  }
}

export default function AdminSupport() {
  const [messages, setMessages] = useState([])
  const [state, setState] = useState('loading')
  const [filter, setFilter] = useState('all')
  const [openRow, setOpenRow] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    let active = true
    ;(async () => {
      const { data, error } = await supabase
        .from('support_messages')
        .select('id, email, subject, message, status, created_at')
        .order('created_at', { ascending: false })
      if (!active) return
      if (error) {
        setState('error')
        return
      }
      setMessages(data || [])
      setState('ready')
    })()
    return () => {
      active = false
    }
  }, [])

  const rows = useMemo(
    () => (filter === 'all' ? messages : messages.filter((m) => m.status === filter)),
    [messages, filter]
  )

  async function toggle(msg) {
    setActionError('')
    setBusyId(msg.id)
    try {
      const type = msg.status === 'open' ? 'support.close' : 'support.reopen'
      const { status } = await adminAction(type, { messageId: msg.id })
      setMessages((cur) => cur.map((m) => (m.id === msg.id ? { ...m, status } : m)))
    } catch (e) {
      setActionError(e.message || 'Action failed.')
    } finally {
      setBusyId(null)
    }
  }

  const columns = [
    {
      key: 'subject',
      header: 'Subject',
      render: (m) => (
        <div>
          <button
            type="button"
            onClick={() => setOpenRow(openRow === m.id ? null : m.id)}
            className="text-left font-semibold text-snow hover:text-signal"
          >
            {m.subject || '(no subject)'}
          </button>
          <div className="font-mono text-xs text-fog">{m.email}</div>
          {openRow === m.id && (
            <p className="mt-3 max-w-xl whitespace-pre-wrap rounded-lg border border-line bg-ink p-3 text-sm text-mist">
              {m.message}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (m) => <span className={`badge ${STATUS_STYLES[m.status] || ''}`}>{m.status}</span>,
    },
    {
      key: 'created_at',
      header: 'Received',
      render: (m) => <span className="font-mono text-xs text-fog">{fmtDate(m.created_at)}</span>,
    },
  ]

  const actions = (m) => (
    <button
      type="button"
      disabled={busyId === m.id}
      onClick={() => toggle(m)}
      className="btn-outline px-3 py-1.5 text-xs disabled:opacity-40"
    >
      {busyId === m.id ? '…' : m.status === 'open' ? 'Mark closed' : 'Reopen'}
    </button>
  )

  return (
    <section className="section pt-16">
      <div className="container-x">
        <p className="eyebrow">Admin</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Support inbox</h1>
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
          error={state === 'error' ? 'Could not load support messages.' : ''}
          empty="No support messages here."
          actions={actions}
        />
      </div>
    </section>
  )
}
