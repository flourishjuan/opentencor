import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import siteConfig from '../config/site.js'

const UPDATED = 'May 29, 2026'

export default function CookiePolicy() {
  const { company, name } = siteConfig
  useEffect(() => {
    document.title = `Cookie Policy — ${name}`
  }, [name])

  return (
    <section className="section pt-16">
      <div className="container-x max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Cookie Policy</h1>
        <p className="mt-3 font-mono text-xs text-fog">Last updated: {UPDATED}</p>

        <div className="mt-8 space-y-8 leading-relaxed text-mist">
          <p>
            This Cookie Policy explains how {company.legalName} uses cookies and similar technologies
            on {name} ({siteConfig.url}).
          </p>

          <div>
            <h2 className="text-xl font-bold text-snow">What are cookies?</h2>
            <p className="mt-3">
              Cookies are small text files stored on your device that help websites function and
              remember information about your visit.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">Types of cookies we use</h2>
            <ul className="mt-3 space-y-2">
              <li>• <span className="text-snow">Essential cookies</span> — required to sign in and keep the service secure.</li>
              <li>• <span className="text-snow">Preference cookies</span> — remember settings and choices.</li>
              <li>• <span className="text-snow">Analytics cookies</span> — help us understand how the site is used.</li>
              <li>• <span className="text-snow">Advertising cookies</span> — used by Google AdSense to deliver and measure ads.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">Google AdSense and third-party cookies</h2>
            <p className="mt-3">
              We use Google AdSense to display advertising. Google and its partners use cookies
              (including the DoubleClick cookie) to serve ads based on your visits to this site and
              others. These third parties may collect information through these cookies.
            </p>
            <p className="mt-3">
              You can manage or opt out of personalized advertising through Google&apos;s Ads
              Settings (https://adssettings.google.com), and learn more about advertising cookies at
              www.aboutads.info and www.youronlinechoices.eu.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">Managing cookies</h2>
            <p className="mt-3">
              Most browsers let you refuse or delete cookies through their settings. Blocking
              essential cookies may prevent parts of the service from working. For how cookie data
              fits into our broader practices, see our{' '}
              <Link to="/privacy" className="text-signal hover:underline">
                Privacy Policy
              </Link>
              .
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
