import { useState } from 'react'
import siteConfig from '../config/site.js'

const DEFAULT_ITEMS = [
  {
    q: 'How is pricing determined?',
    a: 'Every GPU is listed by its owner with a fixed hourly rate. You pay only for the hours you reserve. OpenTencor AI adds a transparent 10% platform fee at checkout — there are no hidden charges, subscriptions, or egress surprises.',
  },
  {
    q: 'Which GPUs are available?',
    a: 'The marketplace spans data-center accelerators like the NVIDIA H100 and A100 80GB, the L40S for rendering and inference, and prosumer cards such as the RTX 4090 for development. Availability changes as providers add capacity.',
  },
  {
    q: 'How do payouts work for GPU providers?',
    a: 'Providers connect a Stripe account during onboarding. When a rental completes, your earnings — the hourly rate minus the 10% platform fee — are transferred to your connected account automatically.',
  },
  {
    q: 'Is my data safe between rentals?',
    a: 'Instances are isolated per rental and storage is wiped when a session ends. We recommend encrypting sensitive datasets and using ephemeral volumes for confidential workloads.',
  },
  {
    q: 'Can I cancel a reservation?',
    a: 'Pending reservations can be cancelled before they start at no charge. Once an instance is active you are billed for the hours used. Cancellation specifics are shown before you confirm any booking.',
  },
  {
    q: 'How do I get support?',
    a: `Reach our team any time at ${siteConfig.company.email} or ${siteConfig.company.phoneDisplay}. We typically respond within one business day.`,
  },
]

export default function FAQ({ items = DEFAULT_ITEMS, title = 'Frequently asked questions' }) {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section className="section">
      <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="eyebrow">Answers</p>
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">{title}</h2>
          <p className="mt-4 max-w-sm text-fog">
            Everything you need to know about renting and listing compute. Still curious?{' '}
            <a href={`mailto:${siteConfig.company.email}`} className="text-signal hover:underline">
              Talk to us
            </a>
            .
          </p>
        </div>

        <div className="divide-y divide-line border-t border-line">
          {items.map((item, i) => {
            const isOpen = openIndex === i
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : i)}
                  className="flex w-full items-center justify-between gap-6 py-5 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="font-display text-lg font-semibold text-snow">{item.q}</span>
                  <span
                    className={`flex h-7 w-7 flex-none items-center justify-center rounded-full border border-line-2 text-signal transition-transform ${
                      isOpen ? 'rotate-45' : ''
                    }`}
                    aria-hidden="true"
                  >
                    +
                  </span>
                </button>
                <div
                  className={`grid transition-all duration-300 ${
                    isOpen ? 'grid-rows-[1fr] pb-6 opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <p className="overflow-hidden text-sm leading-relaxed text-mist">{item.a}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
