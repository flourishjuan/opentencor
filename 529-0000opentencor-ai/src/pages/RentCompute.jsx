import { Link } from 'react-router-dom'
import siteConfig from '../config/site.js'
import AdSenseBlock from '../components/AdSenseBlock.jsx'

const USE_CASES = [
  {
    t: 'Model training',
    d: 'Spin up multi-GPU H100 nodes with NVLink for distributed training runs, then release them the moment the job finishes.',
  },
  {
    t: 'Fine-tuning',
    d: 'A single A100 80GB is plenty for LoRA and full fine-tunes of mid-size models — without buying a card that idles afterward.',
  },
  {
    t: 'Inference & serving',
    d: 'Deploy on cost-efficient L40S capacity and scale horizontally as traffic grows. Pay for the hours your endpoint actually serves.',
  },
  {
    t: 'Rendering & simulation',
    d: 'Batch-render scenes or run physics simulations on high-VRAM GPUs, paying only while the queue is active.',
  },
  {
    t: 'Research & experiments',
    d: 'Reproduce papers, run sweeps, and test ideas on the exact hardware they target without a procurement cycle.',
  },
  {
    t: 'Prototyping',
    d: 'Grab an affordable RTX 4090 dev box to iterate quickly before committing to a larger training run.',
  },
]

const STEPS = [
  ['Browse', 'Find a node by model, VRAM, region, and price.'],
  ['Reserve', 'Confirm your hours; fee shown upfront via Stripe.'],
  ['Connect', 'Access over SSH or Jupyter and run your workload.'],
  ['Release', 'Tear down when finished and billing stops.'],
]

export default function RentCompute() {
  return (
    <>
      <section className="section pb-10 pt-16">
        <div className="container-x max-w-3xl">
          <p className="eyebrow">For buyers</p>
          <h1 className="mt-4 text-balance text-4xl font-extrabold leading-[1.05] sm:text-5xl">
            On-demand GPUs for <span className="text-signal">every workload</span>
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-mist">
            Reserve data-center accelerators by the hour and only pay for what you run. From a single
            RTX 4090 to an eight-way H100 cluster, the capacity is ready when you are.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/marketplace" className="btn-primary">
              Browse available GPUs
            </Link>
            <Link to="/pricing" className="btn-outline">
              View pricing
            </Link>
          </div>
        </div>
      </section>

      {/* Getting started */}
      <section className="pb-8">
        <div className="container-x grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <div key={t} className="bg-ink-2 p-7">
              <span className="font-mono text-sm text-signal">0{i + 1}</span>
              <h3 className="mt-3 font-display text-lg font-bold text-snow">{t}</h3>
              <p className="mt-2 text-sm text-fog">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Use cases */}
      <section className="section">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="eyebrow">What people run</p>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">Built for real ML and graphics work</h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {USE_CASES.map((u) => (
              <div key={u.t} className="card card-hover p-7">
                <h3 className="font-display text-lg font-bold text-snow">{u.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-fog">{u.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AdSenseBlock className="pb-4" />

      {/* Reassurance */}
      <section className="section pt-4">
        <div className="container-x grid gap-6 md:grid-cols-3">
          {[
            ['Upfront pricing', `Every reservation shows the compute subtotal and the ${siteConfig.fees.platformFeePercentLabel} fee before you confirm.`],
            ['Isolated instances', 'Storage is wiped between rentals so your data never lingers on shared hardware.'],
            ['Real support', `Questions about a workload or a booking? Reach us at ${siteConfig.company.email}.`],
          ].map(([t, d]) => (
            <div key={t} className="card p-7">
              <h3 className="font-display text-lg font-bold text-snow">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-fog">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section pt-0">
        <div className="container-x rounded-3xl border border-line bg-ink-2 px-6 py-14 text-center sm:px-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Your next training run is one click away</h2>
          <Link to="/marketplace" className="btn-primary mt-7">
            Open the marketplace
          </Link>
        </div>
      </section>
    </>
  )
}
