import { Link } from 'react-router-dom'
import AdSenseBlock from '../components/AdSenseBlock.jsx'
import FAQ from '../components/FAQ.jsx'

const BUYER_STEPS = [
  {
    t: 'Browse and compare',
    d: 'Open the marketplace and filter live capacity by GPU model, VRAM, region, and hourly rate. Each listing shows the underlying CPU, system memory, storage, and interconnect so you know exactly what you are reserving.',
  },
  {
    t: 'Reserve your instance',
    d: 'Pick your hours and confirm. The compute subtotal and the 10% platform fee are itemized before you pay — no estimate-then-surprise billing. Payment is handled securely through Stripe Checkout.',
  },
  {
    t: 'Connect over SSH or Jupyter',
    d: 'Once the instance is provisioned you receive connection details. Pull your container, mount a volume, and start training, fine-tuning, or serving in minutes.',
  },
  {
    t: 'Stop when you are done',
    d: 'Tear the instance down and billing stops. Storage attached to the rental is wiped, keeping each workload isolated from the next.',
  },
]

const SELLER_STEPS = [
  {
    t: 'Create a provider profile',
    d: 'Tell buyers who you are and connect a Stripe account so payouts can be delivered. Onboarding takes a few minutes.',
  },
  {
    t: 'List your hardware',
    d: 'Add each node with its GPU model, count, VRAM, CPU, memory, and region. Set an hourly rate and the windows when your hardware is available.',
  },
  {
    t: 'Accept bookings automatically',
    d: 'OpenTencor routes matching demand to your listing and manages the rental lifecycle and billing on your behalf.',
  },
  {
    t: 'Get paid',
    d: 'When a rental completes, your earnings settle to your connected Stripe account. You keep your full hourly rate; the platform fee is charged to the buyer.',
  },
]

function Track({ label, steps }) {
  return (
    <div>
      <p className="eyebrow">{label}</p>
      <ol className="mt-8 space-y-px overflow-hidden rounded-2xl border border-line bg-line">
        {steps.map((s, i) => (
          <li key={s.t} className="flex gap-5 bg-ink-2 p-6 sm:p-8">
            <span className="font-display text-3xl font-bold text-signal/40">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-snow">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fog">{s.d}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function HowItWorks() {
  return (
    <>
      <section className="section pb-10 pt-16">
        <div className="container-x max-w-3xl">
          <p className="eyebrow">How it works</p>
          <h1 className="mt-4 text-balance text-4xl font-extrabold sm:text-5xl">
            One marketplace, two sides, zero friction
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-mist">
            OpenTencor AI matches people who need GPU compute with the providers who own it. Buyers
            rent by the hour; providers earn from capacity that would otherwise sit idle. Here is the
            full lifecycle for each side.
          </p>
        </div>
      </section>

      <section className="pb-8">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:gap-8">
          <Track label="Renting compute" steps={BUYER_STEPS} />
          <Track label="Providing compute" steps={SELLER_STEPS} />
        </div>
      </section>

      {/* Settlement explainer */}
      <section className="section">
        <div className="container-x">
          <div className="card grid gap-8 p-8 sm:p-12 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div>
              <p className="eyebrow">The money flow</p>
              <h2 className="mt-4 text-3xl font-bold">Payments handled end to end</h2>
              <p className="mt-4 text-sm leading-relaxed text-mist">
                Buyers pay through Stripe Checkout. OpenTencor records the booking, applies the 10%
                platform fee, and transfers the provider&apos;s earnings to their connected Stripe
                account when the rental completes. Every transaction is logged, so both sides have a
                clear record.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link to="/rent-compute" className="btn-primary">
                  Rent compute
                </Link>
                <Link to="/list-gpu" className="btn-outline">
                  Become a provider
                </Link>
              </div>
            </div>

            <ol className="space-y-3 font-mono text-sm">
              {[
                ['01', 'Buyer reserves an instance', 'Compute subtotal + 10% fee'],
                ['02', 'Stripe Checkout collects payment', 'Funds held securely'],
                ['03', 'Instance provisioned & run', 'Usage tracked per hour'],
                ['04', 'Provider paid via Stripe Connect', 'Rate kept in full'],
              ].map(([n, a, b]) => (
                <li
                  key={n}
                  className="flex items-center gap-4 rounded-xl border border-line bg-ink px-4 py-4"
                >
                  <span className="text-signal">{n}</span>
                  <div className="flex-1">
                    <p className="text-snow">{a}</p>
                    <p className="text-xs text-fog">{b}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <AdSenseBlock className="pb-4" />
      <FAQ />
    </>
  )
}
