import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import AdSenseBlock from '../components/AdSenseBlock.jsx'

// Curated fallback so the page is never empty (mirrors seed.sql).
const FALLBACK_LISTINGS = [
  { id: 'f1', title: 'NVIDIA H100 SXM 80GB — 8x NVLink', gpu_model: 'NVIDIA H100 SXM', gpu_count: 8, vram_gb: 80, price_per_hour: 24.0, region: 'us-east', specs: { cpu: 'AMD EPYC 9654', ram_gb: 2048 } },
  { id: 'f2', title: 'NVIDIA H100 PCIe 80GB — single', gpu_model: 'NVIDIA H100 PCIe', gpu_count: 1, vram_gb: 80, price_per_hour: 3.49, region: 'us-east', specs: { cpu: 'AMD EPYC 9354', ram_gb: 384 } },
  { id: 'f3', title: 'NVIDIA A100 80GB — single node', gpu_model: 'NVIDIA A100 80GB', gpu_count: 1, vram_gb: 80, price_per_hour: 1.89, region: 'us-west', specs: { cpu: 'AMD EPYC 7543', ram_gb: 256 } },
  { id: 'f4', title: 'NVIDIA L40S — render & inference', gpu_model: 'NVIDIA L40S', gpu_count: 1, vram_gb: 48, price_per_hour: 0.95, region: 'us-west', specs: { cpu: 'Intel Xeon Gold 6338', ram_gb: 128 } },
  { id: 'f5', title: 'NVIDIA A100 40GB — 4x cluster', gpu_model: 'NVIDIA A100 40GB', gpu_count: 4, vram_gb: 40, price_per_hour: 6.4, region: 'eu-central', specs: { cpu: 'AMD EPYC 7763', ram_gb: 512 } },
  { id: 'f6', title: 'NVIDIA RTX 4090 — dev box', gpu_model: 'NVIDIA RTX 4090', gpu_count: 1, vram_gb: 24, price_per_hour: 0.44, region: 'us-east', specs: { cpu: 'Intel Core i9-13900K', ram_gb: 64 } },
]

function GpuCard({ listing }) {
  const ram = listing.specs?.ram_gb
  return (
    <div className="card card-hover flex flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <span className="badge">{listing.region || 'global'}</span>
        {listing.gpu_count > 1 && (
          <span className="badge border-signal/40 text-signal">{listing.gpu_count}× GPU</span>
        )}
      </div>
      <h3 className="mt-5 font-display text-lg font-bold leading-snug text-snow">{listing.title}</h3>
      <dl className="mt-4 grid grid-cols-2 gap-y-2 font-mono text-xs text-fog">
        <dt>VRAM</dt>
        <dd className="text-right text-mist">{listing.vram_gb}GB</dd>
        <dt>GPUs</dt>
        <dd className="text-right text-mist">{listing.gpu_count}</dd>
        {ram && (
          <>
            <dt>System RAM</dt>
            <dd className="text-right text-mist">{ram}GB</dd>
          </>
        )}
        {listing.specs?.cpu && (
          <>
            <dt>CPU</dt>
            <dd className="truncate text-right text-mist">{listing.specs.cpu}</dd>
          </>
        )}
      </dl>
      <div className="mt-6 flex items-end justify-between border-t border-line pt-5">
        <div>
          <span className="font-mono text-2xl font-semibold text-signal">
            ${Number(listing.price_per_hour).toFixed(2)}
          </span>
          <span className="font-mono text-xs text-fog"> / GPU-hr</span>
        </div>
        <Link to="/rent-compute" className="btn-primary px-4 py-2 text-xs">
          Rent
        </Link>
      </div>
    </div>
  )
}

export default function Marketplace() {
  const [listings, setListings] = useState(FALLBACK_LISTINGS)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [region, setRegion] = useState('all')
  const [sort, setSort] = useState('price-asc')

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const { data, error } = await supabase
          .from('gpu_listings')
          .select('id, title, gpu_model, gpu_count, vram_gb, price_per_hour, region, specs, status')
          .eq('status', 'active')
        if (!active) return
        if (!error && data && data.length > 0) setListings(data)
      } catch {
        /* keep fallback */
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  const regions = useMemo(
    () => ['all', ...Array.from(new Set(listings.map((l) => l.region).filter(Boolean)))],
    [listings]
  )

  const visible = useMemo(() => {
    let out = listings.filter((l) => {
      const matchesQuery =
        !query ||
        `${l.title} ${l.gpu_model}`.toLowerCase().includes(query.toLowerCase())
      const matchesRegion = region === 'all' || l.region === region
      return matchesQuery && matchesRegion
    })
    out = [...out].sort((a, b) =>
      sort === 'price-asc'
        ? a.price_per_hour - b.price_per_hour
        : b.price_per_hour - a.price_per_hour
    )
    return out
  }, [listings, query, region, sort])

  return (
    <>
      <section className="section pb-10 pt-16">
        <div className="container-x">
          <p className="eyebrow">Marketplace</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold sm:text-5xl">
            Find the right GPU for your workload
          </h1>
          <p className="mt-4 max-w-xl text-mist">
            Live capacity from verified providers. Rates shown per GPU-hour; the 10% platform fee is
            applied at checkout.
          </p>

          {/* Controls */}
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by model, e.g. H100"
              className="field sm:max-w-xs"
              aria-label="Search GPUs"
            />
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="field sm:max-w-[180px]"
              aria-label="Filter by region"
            >
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r === 'all' ? 'All regions' : r}
                </option>
              ))}
            </select>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="field sm:max-w-[200px]"
              aria-label="Sort by price"
            >
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
            <span className="font-mono text-xs text-fog sm:ml-auto">
              {loading ? 'syncing…' : `${visible.length} results`}
            </span>
          </div>
        </div>
      </section>

      <section className="pb-8">
        <div className="container-x">
          {visible.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-mist">No GPUs match your filters.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setRegion('all')
                }}
                className="btn-outline mt-5"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((l) => (
                <GpuCard key={l.id} listing={l} />
              ))}
            </div>
          )}
        </div>
      </section>

      <AdSenseBlock className="py-8" />

      <section className="section pt-4">
        <div className="container-x rounded-3xl border border-line bg-ink-2 px-6 py-12 text-center sm:px-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Have GPUs sitting idle?</h2>
          <p className="mx-auto mt-3 max-w-md text-fog">
            List them on OpenTencor and earn whenever they are not in use.
          </p>
          <Link to="/list-gpu" className="btn-primary mt-7">
            List your GPU
          </Link>
        </div>
      </section>
    </>
  )
}
