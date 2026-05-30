import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'

function FullLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex items-center gap-3 text-fog">
        <span className="h-2.5 w-2.5 animate-pulse-soft rounded-full bg-signal" />
        <span className="font-mono text-sm">Loading your account…</span>
      </div>
    </div>
  )
}

/**
 * Gate for any authenticated route. Resolves the Supabase session and the
 * user's profile (role), then exposes them to children via Outlet context:
 *   const { user, profile, session, refreshProfile } = useOutletContext()
 */
export default function AuthGuard() {
  const location = useLocation()
  const [sessionChecked, setSessionChecked] = useState(false)
  const [profileChecked, setProfileChecked] = useState(false)
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)

  // Resolve session + subscribe to changes.
  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setSessionChecked(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      setSessionChecked(true)
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  // Load the profile whenever the user changes.
  const loadProfile = async (uid) => {
    const { data } = await supabase
      .from('profiles')
      .select('id, email, full_name, avatar_url, role')
      .eq('id', uid)
      .single()
    return data ?? null
  }

  useEffect(() => {
    let active = true
    const uid = session?.user?.id
    if (!uid) {
      setProfile(null)
      setProfileChecked(sessionChecked)
      return
    }
    setProfileChecked(false)
    loadProfile(uid).then((p) => {
      if (active) {
        setProfile(p)
        setProfileChecked(true)
      }
    })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id, sessionChecked])

  if (!sessionChecked || !profileChecked) return <FullLoader />
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />

  const ctx = {
    session,
    user: session.user,
    profile,
    refreshProfile: async () => setProfile(await loadProfile(session.user.id)),
  }
  return <Outlet context={ctx} />
}
