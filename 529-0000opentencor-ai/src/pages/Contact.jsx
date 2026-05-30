import { useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import { getUser } from '../lib/auth.js'
import siteConfig from '../config/site.js'

const initial = { name: '', email: '', subject: '', message: '' }

export default function Contact() {
  const { company } = siteConfig
  const [form, setForm] = useState(initial)
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus('sending')
    setError('')
    try {
      // Attach user_id when signed in; anonymous submissions are allowed by RLS.
      const user = await getUser()
      const { error: insertError } = await supabase.from('support_messages').insert({
        user_id: user?.id ?? null,
        email: form.email,
        subject: form.subject || `Message from ${form.name}`,
        message: `${form.name ? `From: ${form.name}\n\n` : ''}${form.message}`,
      })
      if (insertError) throw insertError
      setStatus('sent')
      setForm(initial)
    } catch (err) {
      setStatus('error')
      setError(
        err?.message ||
          'Something went wrong sending your message. Please email us directly instead.'
      )
    }
  }

  return (
    <section className="section pt-16">
      <div className="container-x grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Left: info */}
        <div>
          <p className="eyebrow">Contact</p>
          <h1 className="mt-4 text-balance text-4xl font-extrabold sm:text-5xl">
            Let&apos;s talk compute
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-mist">
            Renting, listing hardware, partnerships, or support — send us a note and we&apos;ll get
            back to you, usually within one business day.
          </p>

          <div className="mt-10 space-y-3 font-mono text-sm">
            <a
              href={`mailto:${company.email}`}
              className="flex items-center justify-between rounded-xl border border-line bg-ink-2 px-5 py-4 text-mist transition-colors hover:border-signal hover:text-signal"
            >
              <span className="text-fog">Email</span>
              <span>{company.email}</span>
            </a>
            <a
              href={`tel:${company.phone}`}
              className="flex items-center justify-between rounded-xl border border-line bg-ink-2 px-5 py-4 text-mist transition-colors hover:border-signal hover:text-signal"
            >
              <span className="text-fog">Phone</span>
              <span>{company.phoneDisplay}</span>
            </a>
            <div className="flex items-center justify-between rounded-xl border border-line bg-ink-2 px-5 py-4">
              <span className="text-fog">Company</span>
              <span className="text-mist">{company.legalName}</span>
            </div>
          </div>
        </div>

        {/* Right: form */}
        <div className="card p-8 sm:p-10">
          {status === 'sent' ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-signal text-2xl text-signal">
                ✓
              </div>
              <h2 className="mt-6 text-2xl font-bold">Message sent</h2>
              <p className="mt-3 max-w-sm text-fog">
                Thanks for reaching out. We&apos;ve received your message and will reply to your email
                shortly.
              </p>
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="btn-outline mt-7"
              >
                Send another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h2 className="text-xl font-bold">Send a message</h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="name">
                    Name
                  </label>
                  <input
                    id="name"
                    className="field"
                    value={form.name}
                    onChange={update('name')}
                    placeholder="Your name"
                    required
                  />
                </div>
                <div>
                  <label className="label" htmlFor="email">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    className="field"
                    value={form.email}
                    onChange={update('email')}
                    placeholder="you@company.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="subject">
                  Subject
                </label>
                <input
                  id="subject"
                  className="field"
                  value={form.subject}
                  onChange={update('subject')}
                  placeholder="How can we help?"
                />
              </div>

              <div>
                <label className="label" htmlFor="message">
                  Message
                </label>
                <textarea
                  id="message"
                  className="field min-h-[140px] resize-y"
                  value={form.message}
                  onChange={update('message')}
                  placeholder="Tell us about your workload or your hardware…"
                  required
                />
              </div>

              {status === 'error' && (
                <p className="rounded-lg border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-ember">
                  {error}{' '}
                  <a href={`mailto:${company.email}`} className="underline">
                    Email us
                  </a>
                  .
                </p>
              )}

              <button type="submit" disabled={status === 'sending'} className="btn-primary w-full">
                {status === 'sending' ? 'Sending…' : 'Send message'}
              </button>
              <p className="text-center text-xs text-fog">
                Or email{' '}
                <a href={`mailto:${company.email}`} className="text-signal hover:underline">
                  {company.email}
                </a>
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
