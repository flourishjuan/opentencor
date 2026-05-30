// ============================================================
//  OpenTencor AI — Auth helpers
//
//  Thin wrappers around Supabase Auth + the profiles table.
//  Roles: 'buyer' | 'seller' | 'admin'. Signup can only request
//  buyer/seller; admin is granted server-side (see schema.sql).
// ============================================================

import { supabase } from './supabaseClient.js'

export const ROLES = Object.freeze({
  BUYER: 'buyer',
  SELLER: 'seller',
  ADMIN: 'admin',
})

const SIGNUP_ALLOWED_ROLES = [ROLES.BUYER, ROLES.SELLER]

/**
 * Register a new user. `role` is sanitized client-side and again by
 * the handle_new_user() DB trigger, which forbids self-assigning admin.
 */
export async function signUp({ email, password, fullName = '', role = ROLES.BUYER }) {
  const safeRole = SIGNUP_ALLOWED_ROLES.includes(role) ? role : ROLES.BUYER
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, role: safeRole },
    },
  })
  if (error) throw error
  return data
}

/** Email + password sign in. */
export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

/** Sign the current user out. */
export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

/** Current session (or null). */
export async function getSession() {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data.session ?? null
}

/** Current auth user (or null). */
export async function getUser() {
  const { data, error } = await supabase.auth.getUser()
  if (error) return null
  return data.user ?? null
}

/** Fetch the profile row (incl. role) for the signed-in user. */
export async function getProfile() {
  const user = await getUser()
  if (!user) return null
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, avatar_url, role, created_at')
    .eq('id', user.id)
    .single()
  if (error) throw error
  return data
}

/** Update editable fields on the current user's profile. Role changes are ignored. */
export async function updateProfile({ fullName, avatarUrl }) {
  const user = await getUser()
  if (!user) throw new Error('Not authenticated')
  const patch = {}
  if (fullName !== undefined) patch.full_name = fullName
  if (avatarUrl !== undefined) patch.avatar_url = avatarUrl
  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', user.id)
    .select()
    .single()
  if (error) throw error
  return data
}

/** Convenience role checks. */
export async function getRole() {
  const profile = await getProfile()
  return profile?.role ?? null
}
export async function isAdmin() {
  return (await getRole()) === ROLES.ADMIN
}
export async function isSeller() {
  return (await getRole()) === ROLES.SELLER
}

/**
 * Subscribe to auth state changes. Returns an unsubscribe function.
 *   const unsub = onAuthStateChange((event, session) => {...})
 *   unsub()
 */
export function onAuthStateChange(callback) {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session)
  })
  return () => data.subscription.unsubscribe()
}

export default {
  ROLES,
  signUp,
  signIn,
  signOut,
  getSession,
  getUser,
  getProfile,
  updateProfile,
  getRole,
  isAdmin,
  isSeller,
  onAuthStateChange,
}
