'use client'

import { supabase } from './supabase'

// ─── ACCOUNTS (Supabase) ───────────────────────────────────────────

export async function getAccounts() {
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) { console.error(error); return [] }
  return (data || []).map(mapAccount)
}

export async function addAccount(account) {
  const { data, error } = await supabase
    .from('accounts')
    .insert([{
      service: account.service,
      plan: account.plan,
      email: account.email,
      password: account.password,
      profile: account.profile || '',
      pin: account.pin || '',
      client_name: account.clientName,
      client_phone: account.clientPhone || '',
      notes: account.notes || '',
      expires_at: account.expiresAt,
    }])
    .select()
    .single()
  if (error) { console.error(error); return null }
  return mapAccount(data)
}

export async function updateAccount(id, updates) {
  const { data, error } = await supabase
    .from('accounts')
    .update({
      service: updates.service,
      plan: updates.plan,
      email: updates.email,
      password: updates.password,
      profile: updates.profile || '',
      pin: updates.pin || '',
      client_name: updates.clientName,
      client_phone: updates.clientPhone || '',
      notes: updates.notes || '',
      expires_at: updates.expiresAt,
    })
    .eq('id', id)
    .select()
    .single()
  if (error) { console.error(error); return null }
  return mapAccount(data)
}

export async function deleteAccount(id) {
  const { error } = await supabase.from('accounts').delete().eq('id', id)
  if (error) console.error(error)
}

export async function renewAccount(id) {
  const newExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
  const { data, error } = await supabase
    .from('accounts')
    .update({ expires_at: newExpiry })
    .eq('id', id)
    .select()
    .single()
  if (error) { console.error(error); return null }
  return mapAccount(data)
}

// ─── AUTH (tabla admins en Supabase) ─────────────────────────────

export async function login(user, pass) {
  const { data, error } = await supabase
    .from('admins')
    .select('id, username')
    .eq('username', user)
    .eq('password', pass)
    .single()
  if (error || !data) return false
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('playnova_auth', 'true')
    sessionStorage.setItem('playnova_user', data.username)
  }
  return true
}

export function logout() {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem('playnova_auth')
    sessionStorage.removeItem('playnova_user')
  }
}

export function isLoggedIn() {
  if (typeof window === 'undefined') return false
  return sessionStorage.getItem('playnova_auth') === 'true'
}

export function getCurrentUser() {
  if (typeof window === 'undefined') return ''
  return sessionStorage.getItem('playnova_user') || 'admin'
}

// ─── HELPERS ──────────────────────────────────────────────────────

export function getDaysRemaining(expiresAt) {
  const now = new Date()
  const exp = new Date(expiresAt)
  return Math.ceil((exp - now) / (1000 * 60 * 60 * 24))
}

export function getStatus(expiresAt) {
  const days = getDaysRemaining(expiresAt)
  if (days <= 0) return 'expired'
  if (days <= 2) return 'critical'
  if (days <= 5) return 'warning'
  return 'active'
}

export function getServiceColor(service) {
  const s = service?.toLowerCase()
  if (s?.includes('netflix')) return 'netflix'
  if (s?.includes('crunchyroll')) return 'crunchyroll'
  if (s?.includes('hbo')) return 'hbo'
  if (s?.includes('disney')) return 'disney'
  if (s?.includes('canva')) return 'canva'
  return 'netflix'
}

export function getServiceEmoji(service) {
  const s = service?.toLowerCase()
  if (s?.includes('netflix')) return '🎬'
  if (s?.includes('crunchyroll')) return '🍥'
  if (s?.includes('hbo')) return '👑'
  if (s?.includes('disney')) return '✨'
  if (s?.includes('canva')) return '🎨'
  return '📺'
}

// Convierte snake_case de Supabase a camelCase para el frontend
export function mapAccount(acc) {
  return {
    id: acc.id,
    service: acc.service,
    plan: acc.plan,
    email: acc.email,
    password: acc.password,
    profile: acc.profile,
    pin: acc.pin,
    clientName: acc.client_name,
    clientPhone: acc.client_phone,
    notes: acc.notes,
    expiresAt: acc.expires_at,
    createdAt: acc.created_at,
  }
}
