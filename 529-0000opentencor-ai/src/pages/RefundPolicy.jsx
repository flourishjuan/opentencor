import { useEffect } from 'react'
import siteConfig from '../config/site.js'

const UPDATED = 'May 29, 2026'

export default function RefundPolicy() {
  const { company, name } = siteConfig
  useEffect(() => {
    document.title = `Refund Policy — ${name}`
  }, [name])

  return (
    <section className="section pt-16">
      <div className="container-x max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Refund Policy</h1>
        <p className="mt-3 font-mono text-xs text-fog">Last updated: {UPDATED}</p>

        <div className="mt-8 space-y-8 leading-relaxed text-mist">
          <p>
            This Refund Policy describes when refunds may be issued for GPU compute rentals on {name}{' '}
            ({siteConfig.url}), operated by {company.legalName}.
          </p>

          <div>
            <h2 className="text-xl font-bold text-snow">1. Cancellations before start</h2>
            <p className="mt-3">
              A reservation that has not yet started can be cancelled for a full refund of amounts
              charged. Cancellation details are shown before you confirm a booking.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">2. Active and completed rentals</h2>
            <p className="mt-3">
              Once an instance is provisioned and active, charges reflect the compute reserved.
              Completed usage is generally non-refundable, because the provider has supplied the
              resource.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">3. Service failures</h2>
            <p className="mt-3">
              If a rented instance fails to provision, is materially unavailable, or does not match
              the listed specifications through no fault of your own, you may request a refund or
              credit for the affected period. We review such requests and may coordinate with the
              provider.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">4. Platform fee</h2>
            <p className="mt-3">
              Where a rental is fully refunded due to a qualifying service failure or pre-start
              cancellation, the associated platform fee is refunded as well. The platform fee is
              otherwise non-refundable for usage actually delivered.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">5. How to request a refund</h2>
            <p className="mt-3">
              Contact us with your booking reference and a description of the issue within 14 days of
              the rental. Approved refunds are returned to your original payment method through our
              payment processor; timing depends on your bank or card issuer.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">6. Chargebacks</h2>
            <p className="mt-3">
              Please contact us before initiating a chargeback so we can resolve the issue directly.
              Fraudulent chargebacks may result in account suspension.
            </p>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-bold text-snow">Request a refund</h2>
            <p className="mt-3 font-mono text-sm">
              {company.legalName}
              <br />
              Email:{' '}
              <a href={`mailto:${company.email}`} className="text-signal hover:underline">
                {company.email}
              </a>
              <br />
              Phone:{' '}
              <a href={`tel:${company.phone}`} className="text-signal hover:underline">
                {company.phoneDisplay}
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
