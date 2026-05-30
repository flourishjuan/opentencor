import { Link } from 'react-router-dom'
import siteConfig from '../config/site.js'
import AdSenseBlock from '../components/AdSenseBlock.jsx'
import FAQ from '../components/FAQ.jsx'

const STATS = [
  { num: '1,200+', label: 'GPUs online' },
  { num: '$0.44', label: 'Starting / GPU-hr' },
  { num: '11', label: 'Global regions' },
  { num: '99.9%', label: 'Network uptime' },
]

const PREVIEW = [
  { model: 'NVIDIA H100 SXM', vram: '80GB', price: '3.00', tag: 'Training' },
  { model: 'NVIDIA A100 80GB', vram: '80GB', price: '1.89', tag: 'Fine-tuning' },
  { model: 'NVIDIA L40S', vram: '48GB', price: '0.95', tag: 'Inference' },
  { model: 'NVIDIA RTX 4090', vram: '24GB', price: '0.44', tag: 'Dev' },
]

const FEATURES = [
  {
    title: 'Per-second economics',
    body: 'Spin instances up and down freely. You are billed for the compute you actually use — no idle minimums, no lock-in contracts.',
  },
  {
    title: 'Bare-metal performance',
    body: 'Direct access to the accelerator with NVLink and InfiniBand on multi-GPU nodes. No noisy neighbors throttling your throughput.',
  },
  {
    title: 'Transparent 10% fee',
    body: 'One flat platform fee shown at checkout. Providers keep the rest. No egress fees, no surprise line items at the end of the month.',
  },
  {
    title: 'Verified providers',
    body: 'Every listing comes from an onboarded provider with payouts handled through Stripe. Reputation and uptime are tracked per host.',
  },
  {
    title: 'Built for ML workflows',
    body: 'Pre-warmed CUDA images, persistent volumes, and SSH or Jupyter access so you can move from booking to training in minutes.',
  },
  {
    title: 'Earn from idle silicon',
    body: 'List a single workstation or a full rack. Set your rate, define availability, and let OpenTencor route demand to your hardware.',
  },
]

export default function Home() {
  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="section pt-16 sm:pt-24">
        <div className="container-x">
          <div className="mx-auto max-w-4xl text-center">
            <p className="eyebrow mx-auto animate-fade-up">GPU compute marketplace</p>
            <h1 className="mt-6 animate-fade-up text-balance text-5xl font-extrabold leading-[1.02] sm:text-6xl lg:text-7xl">
              Rent GPU compute.
              <br />
              <span className="text-signal">Earn from idle GPUs.</span>
            </h1>
            <p className="mx-auto mt-7 max-w-2xl animate-fade-up text-lg leading-relaxed text-mist">
              OpenTencor AI connects teams that need accelerated compute with the people who own it.
              Book an H100 in seconds, or turn your own GPUs into recurring income.
            </p>
            <div className="mt-9 flex animate-fade-up flex-col justify-center gap-3 sm:flex-row">
              <Link to="/rent-compute" className="btn-primary">
                Rent compute →
              </Link>
              <Link to="/list-gpu" className="btn-outline">
                List your GPU
              </Link>
            </div>
            <p className="mt-5 font-mono text-xs text-fog">
              No setup fees · Pay per hour · {siteConfig.fees.platformFeePercentLabel} platform fee
            </p>
          </div>

          {/* Stats */}
          <div className="mx-auto mt-20 grid max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="bg-ink-2 px-6 py-8 text-center">
                <div className="stat-num">{s.num}</div>
                <div className="mt-2 font-mono text-xs uppercase tracking-wider text-fog">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- GPU preview ---------------- */}
      <section className="section pt-0">
        <div className="container-x">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Available now</p>
              <h2 className="mt-4 text-3xl font-bold sm:text-4xl">Popular accelerators</h2>
            </div>
            <Link to="/marketplace" className="hidden text-sm text-signal hover:underline sm:block">
              View full marketplace →
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PREVIEW.map((g) => (
              <Link
                key={g.model}
                to="/marketplace"
                className="card card-hover group flex flex-col p-6"
              >
                <span className="badge self-start">{g.tag}</span>
                <h3 className="mt-5 font-display text-lg font-bold text-snow">{g.model}</h3>
                <p className="mt-1 font-mono text-sm text-fog">{g.vram} VRAM</p>
                <div className="mt-6 flex items-end justify-between">
                  <div>
                    <span className="font-mono text-2xl font-semibold text-signal">${g.price}</span>
                    <span className="font-mono text-xs text-fog"> / hr</span>
                  </div>
                  <span className="text-mist transition-transform group-hover:translate-x-1">→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Dual how it works ---------------- */}
      <section className="section pt-0">
        <div className="container-x grid gap-6 lg:grid-cols-2">
          <div className="card p-8 sm:p-10">
            <p className="eyebrow">For buyers</p>
            <h3 className="mt-4 text-2xl font-bold">Get compute in three steps</h3>
            <ol className="mt-8 space-y-6">
              {[
                ['Browse the marketplace', 'Filter by GPU model, VRAM, region, and price to find the right node.'],
                ['Book by the hour', 'Reserve instantly. The 10% platform fee is shown before you confirm.'],
                ['Connect and run', 'Access your instance over SSH or Jupyter and start your workload.'],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-signal font-mono text-sm text-signal">
                    {i + 1}
                  </span>
                  <div>
                    <h4 className="font-semibold text-snow">{t}</h4>
                    <p className="mt-1 text-sm text-fog">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link to="/rent-compute" className="btn-outline mt-8">
              Start renting
            </Link>
          </div>

          <div className="card p-8 sm:p-10">
            <p className="eyebrow">For providers</p>
            <h3 className="mt-4 text-2xl font-bold">Monetize your hardware</h3>
            <ol className="mt-8 space-y-6">
              {[
                ['List your GPUs', 'Describe your hardware, set an hourly rate, and define availability.'],
                ['Receive bookings', 'OpenTencor routes demand to your node and handles billing for you.'],
                ['Get paid via Stripe', 'Earnings — your rate minus the 10% fee — settle to your account.'],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-signal font-mono text-sm text-signal">
                    {i + 1}
                  </span>
                  <div>
                    <h4 className="font-semibold text-snow">{t}</h4>
                    <p className="mt-1 text-sm text-fog">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link to="/list-gpu" className="btn-outline mt-8">
              Become a provider
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- Features ---------------- */}
      <section className="section pt-0">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="eyebrow">Why OpenTencor</p>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Infrastructure that respects your budget and your time
            </h2>
          </div>
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-ink-2 p-8">
                <h3 className="font-display text-lg font-bold text-snow">{f.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-fog">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Ad (content page — allowed) ---------------- */}
      <AdSenseBlock className="pb-4" />

      {/* ---------------- CTA ---------------- */}
      <section className="section">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-3xl border border-line bg-ink-2 px-6 py-16 text-center sm:px-12">
            <div
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                background:
                  'radial-gradient(circle at 50% 0%, rgba(200,242,78,0.16), transparent 55%)',
              }}
            />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-balance text-3xl font-bold sm:text-4xl">
                Whether you need GPUs or own them, OpenTencor pays off.
              </h2>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link to="/marketplace" className="btn-primary">
                  Browse the marketplace
                </Link>
                <Link to="/how-it-works" className="btn-outline">
                  See how it works
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FAQ />
    </>
  )
}
