import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import siteConfig from '../config/site.js'

const UPDATED = 'May 29, 2026'

export default function PrivacyPolicy() {
  const { company, name } = siteConfig
  useEffect(() => {
    document.title = `Privacy Policy — ${name}`
  }, [name])

  return (
    <section className="section pt-16">
      <div className="container-x max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Privacy Policy</h1>
        <p className="mt-3 font-mono text-xs text-fog">Last updated: {UPDATED}</p>

        <div className="mt-8 space-y-8 leading-relaxed text-mist">
          <p>
            This Privacy Policy explains how {company.legalName} (“we”, “us”), operator of {name} at{' '}
            {siteConfig.url}, collects, uses, and protects your information when you use our GPU
            compute marketplace.
          </p>

          <div>
            <h2 className="text-xl font-bold text-snow">1. Information we collect</h2>
            <p className="mt-3">We collect information you provide and information generated through use of the service:</p>
            <ul className="mt-3 space-y-2">
              <li>• Account details such as your name, email address, and role (buyer or provider).</li>
              <li>• Listing and booking data, including hardware specifications, rental hours, and order history.</li>
              <li>• Support communications you send to us.</li>
              <li>• Technical data such as device, browser, and usage information collected automatically.</li>
            </ul>
            <p className="mt-3">
              Payments are processed by Stripe. We do not store full card numbers or bank credentials
              on our servers; that data is handled directly by our payment processor.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">2. How we use information</h2>
            <p className="mt-3">
              We use your information to operate the marketplace, process bookings and payouts,
              provide support, prevent fraud and abuse, comply with legal obligations, and improve
              the service.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">3. Cookies and advertising</h2>
            <p className="mt-3">
              We use cookies and similar technologies to keep you signed in, remember preferences,
              and understand usage. We also display advertising through Google AdSense.
            </p>
            <p className="mt-3">
              Third-party vendors, including Google, use cookies to serve ads based on your prior
              visits to this and other websites. Google&apos;s use of advertising cookies enables it
              and its partners to serve ads to you based on your visits to our site and other sites
              on the Internet. You may opt out of personalized advertising by visiting Google&apos;s
              Ads Settings (https://adssettings.google.com) or www.aboutads.info. See our{' '}
              <Link to="/cookies" className="text-signal hover:underline">
                Cookie Policy
              </Link>{' '}
              for details.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">4. Sharing of information</h2>
            <p className="mt-3">
              We share information with service providers who help us operate (such as our hosting,
              database, and payment partners), with other marketplace participants only as needed to
              complete a transaction, and where required by law. We do not sell your personal
              information.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">5. Data retention and security</h2>
            <p className="mt-3">
              We retain personal data for as long as your account is active or as needed to provide
              the service and meet legal obligations. We apply reasonable technical and
              organizational measures to protect your data, though no method of transmission or
              storage is completely secure.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">6. Your rights</h2>
            <p className="mt-3">
              Depending on your location, you may have rights to access, correct, delete, or restrict
              the processing of your personal data, and to object to certain uses. To exercise these
              rights, contact us using the details below.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">7. Children</h2>
            <p className="mt-3">
              The service is not directed to children under 18, and we do not knowingly collect
              personal information from them.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">8. Changes</h2>
            <p className="mt-3">
              We may update this policy from time to time. Material changes will be reflected by the
              “Last updated” date above.
            </p>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-bold text-snow">Contact us</h2>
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
