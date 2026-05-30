import { Link } from 'react-router-dom'
import siteConfig from '../config/site.js'
import AdSenseBlock from '../components/AdSenseBlock.jsx'

const VALUES = [
  ['Open by default', 'Compute should not be gatekept by a handful of hyperscalers. We open the market to anyone with capacity to offer or work to run.'],
  ['Transparent economics', 'One clear fee, shown before you pay. Providers keep their full rate. No lock-in, no hidden egress charges.'],
  ['Utilization over waste', 'GPUs are expensive and frequently idle. Matching that idle capacity with real demand is good for budgets and for the planet.'],
  ['Reliability matters', 'Verified providers, isolated instances, and tracked uptime so teams can trust the hardware they rent.'],
]

const STATS = [
  ['1,200+', 'GPUs listed'],
  ['11', 'Regions'],
  ['10%', 'Flat platform fee'],
]

export default function About() {
  const { company } = siteConfig
  return (
    <>
      <section className="section pb-10 pt-16">
        <div className="container-x max-w-3xl">
          <p className="eyebrow">About</p>
          <h1 className="mt-4 text-balance text-4xl font-extrabold leading-[1.05] sm:text-5xl">
            Making GPU compute open, fair, and accessible
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-mist">
            OpenTencor AI is a marketplace that connects the people who need accelerated compute with
            the people who own it. We believe the next wave of AI shouldn&apos;t be bottlenecked by
            who can afford to reserve an entire data center.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="pb-8">
        <div className="container-x grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-5 text-mist">
            <h2 className="text-2xl font-bold text-snow">Our mission</h2>
            <p className="leading-relaxed">
              Powerful GPUs sit idle in workstations, studios, and small data centers around the
              world, while researchers and builders wait in queues or overpay for capacity. We exist
              to close that gap — routing demand to wherever the silicon actually is.
            </p>
            <p className="leading-relaxed">
              By keeping the model simple — hourly rates, a single transparent fee, and automated
              payouts — we let providers earn from spare capacity and let teams access the exact
              hardware they need, exactly when they need it.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-line bg-line">
            {STATS.map(([n, l]) => (
              <div key={l} className="bg-ink-2 px-4 py-8 text-center">
                <div className="font-display text-3xl font-bold text-snow">{n}</div>
                <div className="mt-2 font-mono text-[11px] uppercase tracking-wider text-fog">
                  {l}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section">
        <div className="container-x">
          <h2 className="text-3xl font-bold sm:text-4xl">What we stand for</h2>
          <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {VALUES.map(([t, d]) => (
              <div key={t} className="bg-ink-2 p-8">
                <h3 className="font-display text-lg font-bold text-snow">{t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-fog">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AdSenseBlock className="pb-4" />

      {/* Company / contact */}
      <section className="section pt-4">
        <div className="container-x">
          <div className="card grid gap-8 p-8 sm:p-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="eyebrow">The company</p>
              <h2 className="mt-4 text-2xl font-bold">{company.legalName}</h2>
              <p className="mt-4 text-sm leading-relaxed text-mist">
                OpenTencor AI is operated by {company.legalName}. We&apos;re a small, focused team
                building the connective tissue for an open compute economy. Questions, partnerships,
                or press — we&apos;d love to hear from you.
              </p>
            </div>
            <div className="space-y-3 font-mono text-sm">
              <a
                href={`mailto:${company.email}`}
                className="flex items-center justify-between rounded-xl border border-line bg-ink px-5 py-4 text-mist transition-colors hover:border-signal hover:text-signal"
              >
                <span className="text-fog">Email</span>
                <span>{company.email}</span>
              </a>
              <a
                href={`tel:${company.phone}`}
                className="flex items-center justify-between rounded-xl border border-line bg-ink px-5 py-4 text-mist transition-colors hover:border-signal hover:text-signal"
              >
                <span className="text-fog">Phone</span>
                <span>{company.phoneDisplay}</span>
              </a>
              <Link
                to="/contact"
                className="flex items-center justify-between rounded-xl border border-line bg-ink px-5 py-4 text-mist transition-colors hover:border-signal hover:text-signal"
              >
                <span className="text-fog">Contact form</span>
                <span>Send a message →</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
