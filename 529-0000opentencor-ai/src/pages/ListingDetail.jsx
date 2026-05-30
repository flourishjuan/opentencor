import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import { rentGpu } from '../lib/stripeActions.js'
import siteConfig from '../config/site.js'

const FEE = siteConfig.fees.platformFeeRate

export default function ListingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [listing, setListing] = useState(null)
  const [seller, setSeller] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [hours, setHours] = useState(24)
  const [booking, setBooking] = useState(false)
  const [bookError, setBookError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    ;(async () => {
      const { data, error } = await supabase
        .from('gpu_listings')
        .select('id, seller_id, title, gpu_model, gpu_count, vram_gb, price_per_hour, region, description, specs, status')
        .eq('id', id)
        .single()
      if (!active) return
      if (error || !data) {
        setLoadError('This listing could not be found.')
        setLoading(false)
        return
      }
      setListing(data)
      const { data: sp } = await supabase
        .from('seller_profiles')
        .select('business_name, bio')
        .eq('user_id', data.seller_id)
        .maybeSingle()
      if (active) {
        setSeller(sp)
        setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [id])

  const totals = useMemo(() => {
    if (!listing) return null
    const subtotal = Number(listing.price_per_hour) * hours * listing.gpu_count
    const fee = subtotal * FEE
    return { subtotal, fee, total: subtotal + fee }
  }, [listing, hours])

  async function handleBook() {
    setBookError('')
    setBooking(true)
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (!session) {
        navigate('/login', { state: { from: `/listing/${id}` } })
        return
      }
      await rentGpu(id, hours) // creates booking, then checkout session, then redirects to Stripe
    } catch (err) {
      setBooking(false)
      setBookError(err?.message || 'Could not start checkout. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-fog">
        <span className="h-2.5 w-2.5 animate-pulse-soft rounded-full bg-signal" />
        <span className="ml-3 font-mono text-sm">Loading listing…</span>
      </div>
    )
  }

  if (loadError) {
    return (
      <section className="section pt-24">
        <div className="container-x max-w-lg text-center">
          <p className="eyebrow mx-auto">Not found</p>
          <h1 className="mt-4 text-3xl font-bold">Listing unavailable</h1>
          <p className="mt-4 text-mist">{loadError}</p>
          <Link to="/marketplace" className="btn-primary mt-8">
            Back to marketplace
          </Link>
        </div>
      </section>
    )
  }

  const fmt = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  const specEntries = Object.entries(listing.specs || {})

  return (
    <section className="section pt-16">
      <div className="container-x">
        <Link to="/marketplace" className="text-sm text-fog hover:text-snow">
          ← Back to marketplace
        </Link>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          {/* Details */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge">{listing.region || 'global'}</span>
              {listing.gpu_count > 1 && (
                <span className="badge border-signal/40 text-signal">{listing.gpu_count}× GPU</span>
              )}
              {listing.status !== 'active' && (
                <span className="badge border-ember/40 text-ember">{listing.status}</span>
              )}
            </div>

            <h1 className="mt-5 text-3xl font-extrabold sm:text-4xl">{listing.title}</h1>
            <p className="mt-2 font-mono text-sm text-fog">{listing.gpu_model}</p>

            {listing.description && (
              <p className="mt-6 leading-relaxed text-mist">{listing.description}</p>
            )}

            <h2 className="mt-10 text-lg font-bold">Specifications</h2>
            <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
              {[
                ['GPU model', listing.gpu_model],
                ['GPU count', listing.gpu_count],
                ['VRAM / GPU', `${listing.vram_gb}GB`],
                ...specEntries.map(([k, val]) => [
                  k === 'ram_gb' ? 'System RAM' : k.replace(/_/g, ' '),
                  k === 'ram_gb' ? `${val}GB` : String(val),
                ]),
              ].map(([k, val]) => (
                <div key={k} className="bg-ink-2 p-4">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-fog">{k}</dt>
                  <dd className="mt-1 text-sm text-snow">{val}</dd>
                </div>
              ))}
            </dl>

            {seller && (
              <div className="mt-10">
                <h2 className="text-lg font-bold">Provider</h2>
                <div className="card mt-4 p-6">
                  <p className="font-semibold text-snow">{seller.business_name || 'Verified provider'}</p>
                  {seller.bio && <p className="mt-2 text-sm text-fog">{seller.bio}</p>}
                </div>
              </div>
            )}
          </div>

          {/* Booking widget */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="card p-7">
              <div className="flex items-end gap-1">
                <span className="font-mono text-3xl font-bold text-signal">
                  ${Number(listing.price_per_hour).toFixed(2)}
                </span>
                <span className="font-mono text-sm text-fog">/ GPU-hr</span>
              </div>

              <div className="mt-7">
                <label className="label" htmlFor="hours">
                  Hours to reserve — {hours}
                </label>
                <input
                  id="hours"
                  type="range"
                  min="1"
                  max="720"
                  value={hours}
                  onChange={(e) => setHours(parseInt(e.target.value, 10))}
                  className="w-full accent-signal"
                />
                <input
                  type="number"
                  min="1"
                  max="8760"
                  value={hours}
                  onChange={(e) => setHours(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="field mt-3"
                  aria-label="Hours"
                />
              </div>

              {totals && (
                <dl className="mt-6 space-y-2 border-t border-line pt-5 font-mono text-sm">
                  <div className="flex justify-between">
                    <dt className="text-fog">Compute subtotal</dt>
                    <dd className="text-mist">{fmt(totals.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-fog">Platform fee ({siteConfig.fees.platformFeePercentLabel})</dt>
                    <dd className="text-mist">{fmt(totals.fee)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-line pt-2 text-base">
                    <dt className="font-semibold text-snow">Total</dt>
                    <dd className="font-semibold text-signal">{fmt(totals.total)}</dd>
                  </div>
                </dl>
              )}

              {bookError && (
                <p className="mt-4 rounded-lg border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-ember">
                  {bookError}
                </p>
              )}

              <button
                type="button"
                onClick={handleBook}
                disabled={booking || listing.status !== 'active'}
                className="btn-primary mt-6 w-full"
              >
                {listing.status !== 'active'
                  ? 'Currently unavailable'
                  : booking
                    ? 'Starting checkout…'
                    : 'Rent now'}
              </button>
              <p className="mt-3 text-center text-xs text-fog">
                Secure payment via Stripe. You can review before paying.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
