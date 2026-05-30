import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import siteConfig from '../config/site.js'
import AdSenseBlock from '../components/AdSenseBlock.jsx'

const FEE = siteConfig.fees.platformFeeRate

const BENEFITS = [
  ['Set your own rate', 'You decide the hourly price and keep it in full — the platform fee is paid by the buyer.'],
  ['You control availability', 'Open your hardware only during the windows that suit you. Pause any listing instantly.'],
  ['Automatic payouts', 'Earnings settle to your connected Stripe account after each completed rental.'],
  ['No exclusivity', 'List one workstation or an entire rack. Use your hardware yourself whenever you need it.'],
]

const REQUIREMENTS = [
  'A dedicated NVIDIA GPU (RTX 4090, L40S, A100, H100, or comparable).',
  'A stable, reasonably fast internet connection.',
  'Ability to keep the machine powered during your listed availability.',
  'A Stripe account for receiving payouts (created during onboarding).',
]

export default function ListYourGPU() {
  const [rate, setRate] = useState(1.5)
  const [gpus, setGpus] = useState(1)
  const [utilization, setUtilization] = useState(40) // % of the month booked

  const monthly = useMemo(() => {
    const hoursInMonth = 730
    const bookedHours = hoursInMonth * (utilization / 100)
    const gross = rate * gpus * bookedHours
    const platformFee = gross * FEE
    return { gross, net: gross, bookedHours, platformFee }
  }, [rate, gpus, utilization])

  const fmt = (n) =>
    `$${n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`

  return (
    <>
      <section className="section pb-10 pt-16">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow">For GPU providers</p>
            <h1 className="mt-4 text-balance text-4xl font-extrabold leading-[1.05] sm:text-5xl">
              Turn idle GPUs into <span className="text-signal">recurring income</span>
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-mist">
              If your hardware sits unused between jobs, list it on OpenTencor AI and let buyers rent
              it by the hour. You set the price, keep your full rate, and get paid through Stripe.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/contact" className="btn-primary">
                Apply to become a provider
              </Link>
              <Link to="/how-it-works" className="btn-outline">
                See how it works
              </Link>
            </div>
          </div>

          {/* Earnings calculator */}
          <div className="card p-8">
            <h2 className="text-xl font-bold">Earnings calculator</h2>
            <p className="mt-2 text-sm text-fog">Estimate your monthly revenue.</p>

            <div className="mt-8 space-y-7">
              <div>
                <label className="label" htmlFor="s-rate">
                  Your hourly rate — ${rate.toFixed(2)} / GPU-hr
                </label>
                <input
                  id="s-rate"
                  type="range"
                  min="0.4"
                  max="6"
                  step="0.05"
                  value={rate}
                  onChange={(e) => setRate(parseFloat(e.target.value))}
                  className="w-full accent-signal"
                />
              </div>
              <div>
                <label className="label" htmlFor="s-gpus">
                  Number of GPUs — {gpus}
                </label>
                <input
                  id="s-gpus"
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
                <label className="label" htmlFor="s-util">
                  Utilization — {utilization}% of the month booked
                </label>
                <input
                  id="s-util"
                  type="range"
                  min="5"
                  max="95"
                  step="5"
                  value={utilization}
                  onChange={(e) => setUtilization(parseInt(e.target.value, 10))}
                  className="w-full accent-signal"
                />
              </div>
            </div>

            <div className="mt-8 rounded-xl border border-signal/30 bg-signal/[0.06] p-6 text-center">
              <p className="font-mono text-xs uppercase tracking-wider text-fog">
                Estimated monthly earnings
              </p>
              <p className="mt-2 font-display text-4xl font-bold text-signal">{fmt(monthly.net)}</p>
              <p className="mt-2 font-mono text-xs text-fog">
                ≈ {Math.round(monthly.bookedHours)} GPU-hours · you keep your full rate
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="section pt-0">
        <div className="container-x">
          <h2 className="text-3xl font-bold sm:text-4xl">Why providers choose OpenTencor</h2>
          <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {BENEFITS.map(([t, d]) => (
              <div key={t} className="bg-ink-2 p-8">
                <h3 className="font-display text-lg font-bold text-snow">{t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-fog">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AdSenseBlock className="pb-4" />

      {/* Requirements */}
      <section className="section pt-4">
        <div className="container-x grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow">Before you list</p>
            <h2 className="mt-4 text-3xl font-bold">What you need</h2>
            <p className="mt-4 text-mist">
              Listing is straightforward. Make sure your setup meets a few basics so buyers get a
              reliable experience.
            </p>
          </div>
          <ul className="space-y-3">
            {REQUIREMENTS.map((r) => (
              <li
                key={r}
                className="flex items-start gap-3 rounded-xl border border-line bg-ink-2 px-5 py-4"
              >
                <span className="mt-0.5 text-signal" aria-hidden="true">
                  ✓
                </span>
                <span className="text-sm text-mist">{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section pt-0">
        <div className="container-x rounded-3xl border border-line bg-ink-2 px-6 py-14 text-center sm:px-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to start earning?</h2>
          <p className="mx-auto mt-3 max-w-md text-fog">
            Tell us about your hardware and our team will help you get listed.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/contact" className="btn-primary">
              Get in touch
            </Link>
            <a href={`mailto:${siteConfig.company.email}`} className="btn-outline">
              {siteConfig.company.email}
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
