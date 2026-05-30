import { Link } from 'react-router-dom'
import siteConfig from '../config/site.js'

const COLUMNS = [
  {
    heading: 'Marketplace',
    links: [
      { to: '/marketplace', label: 'Browse GPUs' },
      { to: '/rent-compute', label: 'Rent Compute' },
      { to: '/list-gpu', label: 'List Your GPU' },
      { to: '/pricing', label: 'Pricing' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { to: '/about', label: 'About' },
      { to: '/how-it-works', label: 'How It Works' },
      { to: '/blog', label: 'Blog' },
      { to: '/contact', label: 'Contact' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { to: '/privacy', label: 'Privacy Policy' },
      { to: '/terms', label: 'Terms of Service' },
      { to: '/cookies', label: 'Cookie Policy' },
      { to: '/refund', label: 'Refund Policy' },
      { to: '/disclaimer', label: 'Disclaimer' },
      { to: '/acceptable-use', label: 'Acceptable Use' },
    ],
  },
]

export default function Footer() {
  const year = new Date().getFullYear()
  const { company } = siteConfig

  return (
    <footer className="hairline mt-10 bg-ink-2/40">
      <div className="container-x py-16">
        <div className="grid gap-12 md:grid-cols-3 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="font-display text-xl font-bold text-snow">
              OpenTencor<span className="text-signal"> AI</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-fog">
              An open marketplace for GPU compute. Rent A100, H100, and L40S capacity by the hour —
              or turn idle GPUs into recurring income.
            </p>
            <div className="mt-6 space-y-1 font-mono text-sm">
              <a
                href={`mailto:${company.email}`}
                className="block text-mist transition-colors hover:text-signal"
              >
                {company.email}
              </a>
              <a
                href={`tel:${company.phone}`}
                className="block text-mist transition-colors hover:text-signal"
              >
                {company.phoneDisplay}
              </a>
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.heading}>
              <h4 className="font-mono text-xs uppercase tracking-[0.2em] text-fog">
                {col.heading}
              </h4>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-sm text-mist transition-colors hover:text-snow">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="hairline mt-12 flex flex-col gap-4 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-fog">
            © {year} {company.legalName}. All rights reserved.
          </p>
          <p className="font-mono text-xs text-fog">
            Platform fee {siteConfig.fees.platformFeePercentLabel} · {siteConfig.domain}
          </p>
        </div>
      </div>
    </footer>
  )
}
