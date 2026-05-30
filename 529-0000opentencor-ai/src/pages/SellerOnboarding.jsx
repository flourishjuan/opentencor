import { useEffect, useState } from 'react'
import { Link, useOutletContext, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import { startProviderOnboarding } from '../lib/stripeActions.js'

export default function SellerOnboarding() {
  const { user } = useOutletContext()
  const [params] = useSearchParams()
  const justReturned = params.get('onboarding') === 'complete'

  const [profile, setProfile] = useState({ business_name: '', bio: '' })
  const [connect, setConnect] = useState({ accountId: null, payoutEnabled: false })
  const [state, setState] = useState('loading') // loading | ready | error
  const [saving, setSaving] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    let active = true
    ;(async () => {
      const { data, error: e } = await supabase
        .from('seller_profiles')
        .select('business_name, bio, stripe_connect_account_id, payout_enabled')
        .eq('user_id', user.id)
        .maybeSingle()
      if (!active) return
      if (e) {
        setState('error')
        return
      }
      if (data) {
        setProfile({ business_name: data.business_name || '', bio: data.bio || '' })
        setConnect({
          accountId: data.stripe_connect_account_id,
          payoutEnabled: data.payout_enabled,
        })
      }
      setState('ready')
    })()
    return () => {
      active = false
    }
  }, [user.id])

  async function saveProfile(e) {
    e.preventDefault()
    setError('')
    setSaved(false)
    if (!profile.business_name.trim()) {
      setError('Please enter a business or display name.')
      return
    }
    setSaving(true)
    const { error: saveErr } = await supabase.from('seller_profiles').upsert(
      {
        user_id: user.id,
        business_name: profile.business_name.trim(),
        bio: profile.bio.trim(),
      },
      { onConflict: 'user_id' }
    )
    setSaving(false)
    if (saveErr) {
      setError(saveErr.message || 'Could not save your profile.')
      return
    }
    setSaved(true)
  }

  async function connectStripe() {
    setError('')
    setConnecting(true)
    try {
      await startProviderOnboarding() // ensures Connect account, then redirects to Stripe
    } catch (err) {
      setConnecting(false)
      setError(err?.message || 'Could not start Stripe onboarding.')
    }
  }

  return (
    <section className="section pt-16">
      <div className="container-x max-w-2xl">
        <p className="eyebrow">Provider setup</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Become a provider</h1>
        <p className="mt-3 text-fog">
          Set up your provider profile and connect Stripe so you can receive payouts.
        </p>

        {justReturned && (
          <p className="mt-6 rounded-lg border border-signal/40 bg-signal/[0.06] px-4 py-3 text-sm text-signal">
            Thanks — we&apos;re confirming your Stripe details. Payout status updates automatically
            once Stripe finishes verification.
          </p>
        )}

        {state === 'loading' && (
          <div className="mt-8 flex items-center gap-3 text-fog">
            <span className="h-2.5 w-2.5 animate-pulse-soft rounded-full bg-signal" />
            <span className="font-mono text-sm">Loading…</span>
          </div>
        )}

        {state === 'error' && (
          <p className="mt-8 rounded-lg border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-ember">
            Could not load your provider profile. Please refresh.
          </p>
        )}

        {state === 'ready' && (
          <>
            {/* Step 1: profile */}
            <form onSubmit={saveProfile} className="card mt-8 space-y-5 p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-signal font-mono text-xs text-signal">
                  1
                </span>
                <h2 className="text-lg font-bold">Your provider profile</h2>
              </div>
              <div>
                <label className="label" htmlFor="business_name">
                  Business / display name
                </label>
                <input
                  id="business_name"
                  className="field"
                  value={profile.business_name}
                  onChange={(e) => setProfile((p) => ({ ...p, business_name: e.target.value }))}
                  placeholder="Ada GPU Farm"
                />
              </div>
              <div>
                <label className="label" htmlFor="bio">
                  Bio
                </label>
                <textarea
                  id="bio"
                  className="field min-h-[90px] resize-y"
                  value={profile.bio}
                  onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="Tell buyers about your hardware and reliability."
                />
              </div>
              {saved && <p className="text-sm text-signal">Profile saved.</p>}
              <button type="submit" disabled={saving} className="btn-outline">
                {saving ? 'Saving…' : 'Save profile'}
              </button>
            </form>

            {/* Step 2: Stripe */}
            <div className="card mt-6 space-y-5 p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-signal font-mono text-xs text-signal">
                  2
                </span>
                <h2 className="text-lg font-bold">Connect payouts</h2>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-line bg-ink px-5 py-4">
                <span className="font-mono text-sm text-fog">Payout status</span>
                {connect.payoutEnabled ? (
                  <span className="badge border-signal/40 text-signal">Enabled</span>
                ) : connect.accountId ? (
                  <span className="badge border-ember/40 text-ember">Pending verification</span>
                ) : (
                  <span className="badge">Not connected</span>
                )}
              </div>

              <p className="text-sm text-fog">
                We use Stripe to handle payments securely. You&apos;ll be redirected to Stripe to
                provide your details. You keep your full hourly rate — the platform fee is charged to
                buyers.
              </p>

              {error && (
                <p className="rounded-lg border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-ember">
                  {error}
                </p>
              )}

              <button type="button" onClick={connectStripe} disabled={connecting} className="btn-primary">
                {connecting
                  ? 'Redirecting…'
                  : connect.payoutEnabled
                    ? 'Manage on Stripe'
                    : connect.accountId
                      ? 'Finish Stripe setup'
                      : 'Connect with Stripe'}
              </button>
            </div>

            <div className="mt-8 flex gap-3">
              <Link to="/seller" className="btn-ghost">
                ← Back to dashboard
              </Link>
              {connect.payoutEnabled && (
                <Link to="/seller/listings/new" className="btn-outline">
                  Create your first listing →
                </Link>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
