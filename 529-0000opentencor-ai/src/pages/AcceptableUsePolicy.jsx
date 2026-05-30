import { useEffect } from 'react'
import siteConfig from '../config/site.js'

const UPDATED = 'May 29, 2026'

export default function AcceptableUsePolicy() {
  const { company, name } = siteConfig
  useEffect(() => {
    document.title = `Acceptable Use Policy — ${name}`
  }, [name])

  return (
    <section className="section pt-16">
      <div className="container-x max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Acceptable Use Policy</h1>
        <p className="mt-3 font-mono text-xs text-fog">Last updated: {UPDATED}</p>

        <div className="mt-8 space-y-8 leading-relaxed text-mist">
          <p>
            This Acceptable Use Policy (“AUP”) sets out what you may and may not do when using {name}{' '}
            ({siteConfig.url}), operated by {company.legalName}. It applies to both buyers renting
            compute and providers offering it.
          </p>

          <div>
            <h2 className="text-xl font-bold text-snow">Prohibited activities</h2>
            <p className="mt-3">You agree not to use the service, or compute obtained through it, to:</p>
            <ul className="mt-3 space-y-2">
              <li>• Break any applicable law or regulation, or infringe others&apos; rights.</li>
              <li>• Develop, train, or run systems intended to cause harm, including malware, intrusion tools, or weapons-related work.</li>
              <li>• Generate or distribute content that sexually exploits or endangers minors.</li>
              <li>• Conduct unauthorized access, denial-of-service attacks, password cracking, or other abusive network activity.</li>
              <li>• Mine cryptocurrency where a listing prohibits it, or otherwise misrepresent your workload.</li>
              <li>• Process personal data unlawfully or without a proper legal basis.</li>
              <li>• Attempt to access, copy, or tamper with another user&apos;s data, workloads, or account.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">Provider responsibilities</h2>
            <p className="mt-3">
              Providers must accurately describe their hardware, isolate rented workloads from their
              own systems, and never access or interfere with a buyer&apos;s data or running jobs.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">Buyer responsibilities</h2>
            <p className="mt-3">
              Buyers are responsible for the legality of their workloads and data, for securing their
              own credentials and outputs, and for releasing instances when finished.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">Enforcement</h2>
            <p className="mt-3">
              We may investigate suspected violations and, at our discretion, suspend or remove
              listings, cancel bookings, or terminate accounts. Serious violations may be reported to
              the appropriate authorities.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-snow">Reporting abuse</h2>
            <p className="mt-3">
              If you become aware of activity that violates this AUP, please report it to us using the
              contact details below.
            </p>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-bold text-snow">Report abuse / contact</h2>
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
