import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import siteConfig from '../config/site.js'
import AdSenseBlock from '../components/AdSenseBlock.jsx'
import FAQ from '../components/FAQ.jsx'

const RATE_CARD = [
  { model: 'NVIDIA RTX 4090', vram: '24GB', price: 0.44, best: 'Prototyping & dev' },
  { model: 'NVIDIA L40S', vram: '48GB', price: 0.95, best: 'Inference & rendering' },
  { model: 'NVIDIA A100 80GB', vram: '80GB', price: 1.89, best: 'Fine-tuning' },
  { model: 'NVIDIA H100 PCIe', vram: '80GB', price: 3.49, best: 'Training experiments' },
  { model: 'NVIDIA H100 SXM (per GPU)', vram: '80GB', price: 3.0, best: 'Distributed training' },
]

const FEE = siteConfig.fees.platformFeeRate

export default function Pricing() {
  const [rate, setRate] = useState(1.89)
  const [hours, setHours] = useState(24)
  const [gpus, setGpus] = useState(1)

  const calc = useMemo(() => {
    const subtotal = rate * hours * gpus
    const fee = subtotal * FEE
    const total = subtotal + fee
    const sellerEarns = subtotal // provider keeps the rate; fee is added on top for buyer
    return { subtotal, fee, total, sellerEarns }
  }, [rate, hours, gpus])

  const fmt = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  return (
    <>
      <section className="section pb-10 pt-16">
        <div className="container-x text-center">
          <p className="eyebrow mx-auto">Pricing</p>
          <h1 className="mx-auto mt-4 max-w-3xl text-balance text-4xl font-extrabold sm:text-5xl">
            Pay only for the hours you run
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-mist">
            No subscriptions, no reserved-instance commitments, no egress fees. A single transparent{' '}
            <span className="text-signal">{siteConfig.fees.platformFeePercentLabel}</span> platform
            fee is added at checkout — providers keep the rest.
          </p>
        </div>
      </section>

      {/* Estimator + rate card */}
      <section className="pb-8">
        <div className="container-x grid gap-6 lg:grid-cols-[1fr_1fr]">
          {/* Estimator */}
          <div className="card p-8">
            <h2 className="text-xl font-bold">Cost estimator</h2>
            <p className="mt-2 text-sm text-fog">Adjust the inputs to see your total.</p>

            <div className="mt-8 space-y-7">
              <div>
                <label className="label" htmlFor="rate">
                  Hourly rate — {fmt(rate)} / GPU-hr
                </label>
                <input
                  id="rate"
                  type="range"
                  min="0.44"
                  max="6"
                  step="0.01"
                  value={rate}
                  onChange={(e) => setRate(parseFloat(e.target.value))}
                  className="w-full accent-signal"
                />
              </div>
              <div>
                <label className="label" htmlFor="gpus">
                  GPUs — {gpus}
                </label>
                <input
                  id="gpus"
                  type="range"
                  min="1"
                  max="8"
                  step="1"
                  value={gpus}
                  onChange={(e) => setGpus(parseInt(e.target.value, 10))}
                  className="w-full accent-signal"
                />
              </div>
              <div>
                <label className="label" htmlFor="hours">
                  Hours — {hours}
                </label>
                <input
                  id="hours"
                  type="range"
                  min="1"
                  max="720"
                  step="1"
                  value={hours}
                  onChange={(e) => setHours(parseInt(e.target.value, 10))}
                  className="w-full accent-signal"
                />
              </div>
            </div>

            <dl className="mt-8 space-y-3 border-t border-line pt-6 font-mono text-sm">
              <div className="flex justify-between">
                <dt className="text-fog">Compute subtotal</dt>
                <dd className="text-mist">{fmt(calc.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-fog">
                  Platform fee ({siteConfig.fees.platformFeePercentLabel})
                </dt>
                <dd className="text-mist">{fmt(calc.fee)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base">
                <dt className="font-semibold text-snow">You pay</dt>
                <dd className="font-semibold text-signal">{fmt(calc.total)}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs text-fog">
              Provider receives {fmt(calc.sellerEarns)} for this rental.
            </p>
          </div>

          {/* Rate card */}
          <div className="card overflow-hidden">
            <div className="border-b border-line px-8 py-6">
              <h2 className="text-xl font-bold">Indicative rates</h2>
              <p className="mt-1 text-sm text-fog">Starting prices — providers set their own.</p>
            </div>
            <ul className="divide-y divide-line">
              {RATE_CARD.map((r) => (
                <li key={r.model} className="flex items-center justify-between gap-4 px-8 py-5">
                  <div>
                    <p className="font-semibold text-snow">{r.model}</p>
                    <p className="font-mono text-xs text-fog">
                      {r.vram} · {r.best}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-lg font-semibold text-signal">
                      ${r.price.toFixed(2)}
                    </span>
                    <span className="font-mono text-xs text-fog"> /hr</span>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-8 py-6">
              <Link to="/marketplace" className="btn-outline w-full">
                See live availability
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Buyer vs provider economics */}
      <section className="section">
        <div className="container-x grid gap-6 md:grid-cols-2">
          <div className="card p-8">
            <p className="eyebrow">Buyers</p>
            <h3 className="mt-4 text-2xl font-bold">What you pay</h3>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              Your total is the provider&apos;s hourly rate multiplied by hours and GPUs, plus the{' '}
              {siteConfig.fees.platformFeePercentLabel} platform fee. That fee keeps the marketplace
              running, settles payments, and funds support. Nothing else is added.
            </p>
          </div>
          <div className="card p-8">
            <p className="eyebrow">Providers</p>
            <h3 className="mt-4 text-2xl font-bold">What you earn</h3>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              You set your hourly rate and keep it in full — the platform fee is charged to the
              buyer, not deducted from you. Payouts settle to your connected Stripe account once a
              rental completes.
            </p>
          </div>
        </div>
      </section>

      <AdSenseBlock className="pb-4" />
      <FAQ />
    </>
  )
}
