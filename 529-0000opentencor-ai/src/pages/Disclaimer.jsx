import { useEffect } from 'react'
import siteConfig from '../config/site.js'

const UPDATED = 'May 29, 2026'

export default function Disclaimer() {
  const { company, name } = siteConfig
  useEffect(() => {
    document.title = `Disclaimer — ${name}`
  }, [name])

  return (
    <section className="section pt-16">
      <div className="container-x max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Disclaimer</h1>
        <p className="mt-3 font-mono text-xs text-fog">Last updated: {UPDATED}</p>

        <div className="mt-8 space-y-8 leading-relaxed text-mist">
          <div>
            <h2 className="text-xl font-bold text-snow">General information</h2>
            <p className="mt-3">
              The information provided on {name} ({siteConfig.url}), including blog articles and
              guides, is for general informational purposes only. While {company.legalName} strives
              for accuracy, we make no representations or warranties about the completeness,
              reliability, or accuracy of this information.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">No professional advice</h2>
            <p className="mt-3">
              Content on this site does not constitute legal, financial, tax, or professional advice.
              You should consult a qualified professional before making decisions based on it.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">Marketplace and third parties</h2>
            <p className="mt-3">
              GPU compute on the marketplace is supplied by independent providers. {company.legalName}{' '}
              does not warrant the performance, availability, or suitability of any listing for your
              workload. Pricing, performance figures, and hardware references in articles are
              indicative and may change.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">External links and advertising</h2>
            <p className="mt-3">
              This site may contain links to external websites and third-party advertising served
              through Google AdSense. We are not responsible for the content, policies, or practices
              of third-party sites or advertisers.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">Limitation of liability</h2>
            <p className="mt-3">
              {company.legalName} is not liable for any loss or damage arising from reliance on
              information on this site or from the use of compute obtained through the marketplace, to
              the extent permitted by law.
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
