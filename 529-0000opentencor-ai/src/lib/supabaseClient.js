// ============================================================
//  OpenTencor AI — Supabase browser client
//
//  Uses ONLY the public anon key. The service role key must NEVER
//  be imported here or anywhere in the frontend bundle — it lives
//  in server-side env vars used by Netlify Functions.
// ============================================================

import { createClient } from '@supabase/supabase-js'
import siteConfig from '../config/site.js'

const supabaseUrl = siteConfig.env.supabaseUrl
const supabaseAnonKey = siteConfig.env.supabaseAnonKey

if (!supabaseUrl || !supabaseAnonKey) {
  // Fail loud in dev so a missing .env is obvious.
  console.error(
    '[OpenTencor] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. ' +
      'Copy .env.example to .env and fill in your Supabase keys.'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})

export default supabase
