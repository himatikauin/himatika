import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
const mode = import.meta.env.MODE
const productionProjectRef = 'mzbzjsgxldduyhpnxxii'
const expectedStagingRef = import.meta.env.VITE_SUPABASE_STAGING_PROJECT_REF
const configuredProjectRef = (() => {
  try { return new URL(url).hostname.split('.')[0] } catch { return '' }
})()
const stagingTargetIsSafe = mode !== 'staging' || Boolean(
  expectedStagingRef && configuredProjectRef === expectedStagingRef && configuredProjectRef !== productionProjectRef
)

export const isSupabaseConfigured = Boolean(url && key && stagingTargetIsSafe)

if (!isSupabaseConfigured) {
  console.warn(
    (mode === 'staging' && !stagingTargetIsSafe
      ? 'Mode staging menolak project Supabase produksi HIMATIKA. Gunakan project staging terpisah.'
      : 'Supabase belum dikonfigurasi (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). ') +
      ' ' +
      'Situs publik memakai data cadangan; panel admin tidak dapat digunakan.'
  )
}

export const supabase = isSupabaseConfigured
  ? createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
