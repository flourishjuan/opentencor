import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import { signIn } from '../lib/auth.js'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from

  const [form, setForm] = useState({ email: '', password: '' })
  const [status, setStatus] = useState('idle') // idle | submitting
  const [error, setError] = useState('')

  // If already signed in, bounce to the right place.
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) return
      const { data: p } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.session.user.id)
        .single()
      navigate(from || (p?.role === 'seller' ? '/seller' : '/dashboard'), { replace: true })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!form.email || !form.password) {
      setError('Enter your email and password.')
      return
    }
    setStatus('submitting')
    try {
      const { user } = await signIn({ email: form.email, password: form.password })
      const { data: p } = await supabase.from('profiles').select('role').eq('id', user.id).single()
      navigate(from || (p?.role === 'seller' ? '/seller' : '/dashboard'), { replace: true })
    } catch (err) {
      setStatus('idle')
      setError(
        /invalid login/i.test(err?.message || '')
          ? 'Incorrect email or password.'
          : err?.message || 'Could not sign in. Please try again.'
      )
    }
  }

  return (
    <section className="section pt-20">
      <div className="container-x max-w-md">
        <p className="eyebrow">Welcome back</p>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">Sign in to OpenTencor</h1>

        <form onSubmit={handleSubmit} className="card mt-8 space-y-5 p-8">
          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="field"
              value={form.email}
              onChange={update('email')}
              placeholder="you@company.com"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              className="field"
              value={form.password}
              onChange={update('password')}
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <p className="rounded-lg border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-ember">
              {error}
            </p>
          )}

          <button type="submit" disabled={status === 'submitting'} className="btn-primary w-full">
            {status === 'submitting' ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-fog">
          New to OpenTencor?{' '}
          <Link to="/signup" className="text-signal hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  )
}
