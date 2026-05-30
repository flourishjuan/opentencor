import { useEffect } from 'react'
import siteConfig from '../config/site.js'

const UPDATED = 'May 29, 2026'

export default function TermsOfService() {
  const { company, name } = siteConfig
  useEffect(() => {
    document.title = `Terms of Service — ${name}`
  }, [name])

  return (
    <section className="section pt-16">
      <div className="container-x max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Terms of Service</h1>
        <p className="mt-3 font-mono text-xs text-fog">Last updated: {UPDATED}</p>

        <div className="mt-8 space-y-8 leading-relaxed text-mist">
          <p>
            These Terms of Service (“Terms”) govern your use of {name} ({siteConfig.url}), a GPU
            compute marketplace operated by {company.legalName} (“we”, “us”). By using the service
            you agree to these Terms.
          </p>

          <div>
            <h2 className="text-xl font-bold text-snow">1. The marketplace</h2>
            <p className="mt-3">
              {name} connects buyers who wish to rent GPU compute with providers who list their
              hardware. We facilitate listings, bookings, payments, and payouts, but providers are
              independent and responsible for the compute they offer.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">2. Accounts</h2>
            <p className="mt-3">
              You must provide accurate information, keep your credentials secure, and be at least 18
              years old. You are responsible for activity under your account.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">3. Fees and payments</h2>
            <p className="mt-3">
              Buyers pay the provider&apos;s hourly rate plus a platform fee of{' '}
              {siteConfig.fees.platformFeePercentLabel}, shown before checkout. Payments are
              processed by Stripe. Providers receive their earnings, less applicable processing,
              through Stripe Connect. You authorize us and our payment processor to charge and
              disburse amounts as described.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">4. Provider obligations</h2>
            <p className="mt-3">
              Providers must list accurate specifications, maintain reasonable availability and
              reliability during listed windows, and isolate rented workloads from their own data and
              networks. Providers may not interfere with, access, or copy a buyer&apos;s data or
              workloads.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">5. Acceptable use</h2>
            <p className="mt-3">
              You agree to use the service only for lawful purposes and in line with our Acceptable
              Use Policy. We may suspend or remove listings, bookings, or accounts that violate these
              Terms.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">6. Disclaimers</h2>
            <p className="mt-3">
              The service and any compute accessed through it are provided “as is” and “as available”
              without warranties of any kind. We do not guarantee uninterrupted availability,
              specific performance, or fitness for a particular purpose.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">7. Limitation of liability</h2>
            <p className="mt-3">
              To the maximum extent permitted by law, {company.legalName} is not liable for indirect,
              incidental, or consequential damages, or for lost data, profits, or compute results.
              Our total liability for any claim is limited to the fees you paid us in the three months
              before the claim.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">8. Termination</h2>
            <p className="mt-3">
              You may stop using the service at any time. We may suspend or terminate access for
              violations of these Terms or applicable law.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">9. Changes</h2>
            <p className="mt-3">
              We may update these Terms. Continued use after changes constitutes acceptance of the
              updated Terms.
            </p>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-bold text-snow">Contact</h2>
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
