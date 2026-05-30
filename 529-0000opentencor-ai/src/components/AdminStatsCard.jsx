/**
 * Compact metric card for the admin dashboard.
 * Props: label, value, sub (optional), accent (highlight the value)
 */
export default function AdminStatsCard({ label, value, sub, accent = false }) {
  return (
    <div className="card p-6">
      <p className="font-mono text-xs uppercase tracking-wider text-fog">{label}</p>
      <p className={`mt-2 font-display text-3xl font-bold ${accent ? 'text-signal' : 'text-snow'}`}>
        {value}
      </p>
      {sub && <p className="mt-1 text-xs text-fog">{sub}</p>}
    </div>
  )
}
