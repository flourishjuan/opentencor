import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signUp, ROLES } from '../lib/auth.js'

export default function Signup() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirm: '',
    role: ROLES.BUYER,
  })
  const [status, setStatus] = useState('idle') // idle | submitting | confirm
  const [error, setError] = useState('')

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  function validate() {
    if (!form.fullName.trim()) return 'Please enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Enter a valid email address.'
    if (form.password.length < 8) return 'Password must be at least 8 characters.'
    if (form.password !== form.confirm) return 'Passwords do not match.'
    return ''
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const v = validate()
    if (v) {
      setError(v)
      return
    }
    setError('')
    setStatus('submitting')
    try {
      const data = await signUp({
        email: form.email,
        password: form.password,
        fullName: form.fullName.trim(),
        role: form.role,
      })
      // If email confirmation is enabled, there is no session yet.
      if (data.session) {
        navigate(form.role === ROLES.SELLER ? '/seller/onboarding' : '/dashboard', {
          replace: true,
        })
      } else {
        setStatus('confirm')
      }
    } catch (err) {
      setStatus('idle')
      setError(
        /already registered|exists/i.test(err?.message || '')
          ? 'An account with this email already exists. Try signing in.'
          : err?.message || 'Could not create your account. Please try again.'
      )
    }
  }

  if (status === 'confirm') {
    return (
      <section className="section pt-20">
        <div className="container-x max-w-md text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-signal text-2xl text-signal">
            ✓
          </div>
          <h1 className="mt-6 text-3xl font-bold">Check your inbox</h1>
          <p className="mt-4 text-mist">
            We sent a confirmation link to <span className="text-snow">{form.email}</span>. Confirm
            your email, then sign in to continue.
          </p>
          <Link to="/login" className="btn-primary mt-8">
            Go to sign in
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="section pt-20">
      <div className="container-x max-w-md">
        <p className="eyebrow">Get started</p>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">Create your account</h1>

        <form onSubmit={handleSubmit} className="card mt-8 space-y-5 p-8">
          {/* Role */}
          <div>
            <span className="label">I want to…</span>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: ROLES.BUYER, title: 'Rent GPUs', sub: 'Buy compute' },
                { value: ROLES.SELLER, title: 'Provide GPUs', sub: 'Earn income' },
              ].map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => setForm((f) => ({ ...f, role: opt.value }))}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    form.role === opt.value
                      ? 'border-signal bg-signal/[0.06]'
                      : 'border-line hover:border-line-2'
                  }`}
                >
                  <span className="block font-semibold text-snow">{opt.title}</span>
                  <span className="block font-mono text-xs text-fog">{opt.sub}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label" htmlFor="name">
              Full name
            </label>
            <input id="name" className="field" value={form.fullName} onChange={update('fullName')} placeholder="Ada Lovelace" required />
          </div>
          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input id="email" type="email" autoComplete="email" className="field" value={form.email} onChange={update('email')} placeholder="you@company.com" required />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <input id="password" type="password" autoComplete="new-password" className="field" value={form.password} onChange={update('password')} placeholder="8+ characters" required />
            </div>
            <div>
              <label className="label" htmlFor="confirm">
                Confirm
              </label>
              <input id="confirm" type="password" autoComplete="new-password" className="field" value={form.confirm} onChange={update('confirm')} placeholder="Repeat password" required />
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-ember">
              {error}
            </p>
          )}

          <button type="submit" disabled={status === 'submitting'} className="btn-primary w-full">
            {status === 'submitting' ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-fog">
          Already have an account?{' '}
          <Link to="/login" className="text-signal hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  )
}
