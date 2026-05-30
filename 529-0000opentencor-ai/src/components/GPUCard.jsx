import { Link } from 'react-router-dom'

const STATUS_STYLES = {
  active: 'border-signal/40 text-signal',
  paused: 'border-ember/40 text-ember',
  removed: 'border-line text-fog',
}

/**
 * Listing card used across the marketplace and dashboards.
 *
 * Props:
 *   listing     - row from gpu_listings
 *   showStatus  - render the listing status badge
 *   children    - optional footer actions (e.g. edit / pause). When omitted,
 *                 a "View details" link to /listing/:id is shown.
 */
export default function GPUCard({ listing, showStatus = false, children }) {
  const ram = listing.specs?.ram_gb
  const price = Number(listing.price_per_hour).toFixed(2)

  return (
    <div className="card card-hover flex flex-col p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge">{listing.region || 'global'}</span>
        {listing.gpu_count > 1 && (
          <span className="badge border-signal/40 text-signal">{listing.gpu_count}× GPU</span>
        )}
        {showStatus && (
          <span className={`badge ${STATUS_STYLES[listing.status] || ''}`}>{listing.status}</span>
        )}
      </div>

      <h3 className="mt-5 font-display text-lg font-bold leading-snug text-snow">
        <Link to={`/listing/${listing.id}`} className="transition-colors hover:text-signal">
          {listing.title}
        </Link>
      </h3>
      <p className="mt-1 font-mono text-xs text-fog">{listing.gpu_model}</p>

      <dl className="mt-4 grid grid-cols-2 gap-y-2 font-mono text-xs text-fog">
        <dt>VRAM</dt>
        <dd className="text-right text-mist">{listing.vram_gb}GB</dd>
        <dt>GPUs</dt>
        <dd className="text-right text-mist">{listing.gpu_count}</dd>
        {ram ? (
          <>
            <dt>System RAM</dt>
            <dd className="text-right text-mist">{ram}GB</dd>
          </>
        ) : null}
      </dl>

      <div className="mt-6 flex items-end justify-between border-t border-line pt-5">
        <div>
          <span className="font-mono text-2xl font-semibold text-signal">${price}</span>
          <span className="font-mono text-xs text-fog"> / GPU-hr</span>
        </div>
        {!children && (
          <Link to={`/listing/${listing.id}`} className="btn-outline px-4 py-2 text-xs">
            View
          </Link>
        )}
      </div>

      {children && <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-5">{children}</div>}
    </div>
  )
}
