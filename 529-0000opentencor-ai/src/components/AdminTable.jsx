import { NavLink } from 'react-router-dom'

const TABS = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/listings', label: 'Listings' },
  { to: '/admin/payments', label: 'Payments' },
  { to: '/admin/support', label: 'Support' },
]

/** Shared sub-navigation across admin pages. */
export function AdminTabs() {
  return (
    <nav className="mt-6 flex flex-wrap gap-1 border-b border-line">
      {TABS.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          className={({ isActive }) =>
            `-mb-px rounded-t-lg border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'border-signal text-snow'
                : 'border-transparent text-fog hover:text-mist'
            }`
          }
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  )
}

function Loading() {
  return (
    <div className="mt-6 flex items-center gap-3 text-fog">
      <span className="h-2.5 w-2.5 animate-pulse-soft rounded-full bg-signal" />
      <span className="font-mono text-sm">Loading…</span>
    </div>
  )
}

function ErrorBox({ msg }) {
  return (
    <p className="mt-6 rounded-lg border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-ember">
      {msg || 'Something went wrong. Please refresh and try again.'}
    </p>
  )
}

function EmptyBox({ msg }) {
  return <div className="card mt-6 p-10 text-center text-fog">{msg}</div>
}

/**
 * Data table for admin lists.
 *
 * Props:
 *   columns  - [{ key, header, render?(row), className?, tdClassName? }]
 *   rows     - array of records
 *   keyField - unique key field (default 'id')
 *   loading  - boolean
 *   error    - string | falsy
 *   empty    - empty-state message
 *   actions  - optional (row) => node, rendered in a trailing column
 */
export default function AdminTable({
  columns,
  rows,
  keyField = 'id',
  loading = false,
  error = '',
  empty = 'No records found.',
  actions,
}) {
  if (loading) return <Loading />
  if (error) return <ErrorBox msg={error} />
  if (!rows || rows.length === 0) return <EmptyBox msg={empty} />

  return (
    <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead className="bg-ink-2 font-mono text-xs uppercase tracking-wider text-fog">
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={`px-5 py-3 ${c.className || ''}`}>
                {c.header}
              </th>
            ))}
            {actions && <th className="px-5 py-3 text-right">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row[keyField]} className="bg-ink/40">
              {columns.map((c) => (
                <td key={c.key} className={`px-5 py-4 align-top ${c.tdClassName || ''}`}>
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
              {actions && (
                <td className="px-5 py-4 text-right align-top">{actions(row)}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
