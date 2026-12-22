import { supabase, isSupabaseConfigured } from './supabase'

function requireClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase belum dikonfigurasi.')
  }
  return supabase
}

// Memeriksa apakah user yang sedang login terdaftar di tabel admin_users
// (via fungsi database is_himatika_admin, bukan dari data di browser).
export async function isCurrentUserAdmin() {
  const client = requireClient()
  const { data, error } = await client.rpc('is_himatika_admin')
  if (error) return false
  return data === true
}

// Peran user yang sedang login: 'admin' | 'editor' | null (bukan staf).
export async function getCurrentRole() {
  const client = requireClient()
  const { data, error } = await client.rpc('himatika_role')
  if (error) return null
  return data ?? null
}

// Login admin dengan email + password (Supabase Auth).
// Akun yang valid tetapi tidak ada di allowlist langsung dikeluarkan lagi.
export async function signInAdmin(email, password) {
  const client = requireClient()

  const { data, error } = await client.auth.signInWithPassword({
    email: String(email || '').trim(),
    password,
  })
  if (error) throw error

  const role = await getCurrentRole()
  if (!role) {
    await client.auth.signOut()
    throw new Error('Akun ini tidak memiliki akses admin.')
  }

  return { ...data, role }
}

export async function signOutAdmin() {
  if (!supabase) return
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

// Mengembalikan sesi aktif (atau null). Tidak melempar error saat belum dikonfigurasi.
export async function getAdminSession() {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase.auth.getSession()
  if (error) return null
  return data.session
}

// Berlangganan perubahan sesi (login/logout/token refresh). Mengembalikan fungsi unsubscribe.
export function onAdminAuthChange(callback) {
  if (!isSupabaseConfigured || !supabase) return () => {}
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session))
  return () => data.subscription.unsubscribe()
}
