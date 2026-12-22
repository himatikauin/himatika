import { useState } from 'react'
import { supabase } from './lib/supabase'

const TABLES = ['site_settings', 'events', 'explores', 'departments', 'org_members', 'programs', 'ukb', 'media_assets']

function safeError(error) {
  if (error?.code === '42501' || error?.code === 'PGRST301') return 'Akses ditolak oleh autentikasi atau RLS. Untuk media_assets, login sebagai admin lalu coba lagi.'
  if (error?.code === '42P01' || error?.code === 'PGRST205') return 'Tabel tidak ditemukan pada schema API yang aktif.'
  if (error?.code === 'PGRST116') return 'Respons tabel tidak sesuai dengan query diagnostik.'
  if (error?.message?.toLowerCase().includes('fetch')) return 'Browser gagal mencapai Supabase. Periksa jaringan dan CORS.'
  return 'Permintaan gagal. Periksa sesi admin, akses RLS, dan log Network browser.'
}

export default function LocalDiagnostics() {
  const [results, setResults] = useState({})
  const [busy, setBusy] = useState(false)
  const host = (() => { try { return new URL(import.meta.env.VITE_SUPABASE_URL).host } catch { return 'URL belum dikonfigurasi' } })()
  const localOnly = import.meta.env.DEV && ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname)

  if (!localOnly) return null

  async function check() {
    if (!supabase) return
    setBusy(true)
    setResults(Object.fromEntries(TABLES.map(table => [table, { state: 'Memeriksa…' }])))
    await Promise.all(TABLES.map(async table => {
      try {
        const { error } = await supabase.from(table).select('id').limit(1)
        setResults(current => ({ ...current, [table]: error ? { state: 'Gagal', message: safeError(error) } : { state: 'Berhasil', message: 'SELECT diizinkan; tidak ada data yang ditampilkan.' } }))
      } catch (error) {
        setResults(current => ({ ...current, [table]: { state: 'Gagal', message: safeError(error) } }))
      }
    }))
    setBusy(false)
  }

  return <main className="mx-auto min-h-screen max-w-4xl p-6 text-[#4A070A]">
    <h1 className="text-3xl font-bold">Diagnostik Supabase lokal</h1>
    <p className="mt-2">Mode development localhost. Pemeriksaan hanya menjalankan SELECT id LIMIT 1.</p>
    <p className="mt-2 break-all">Project host: <strong>{host}</strong></p>
    {!supabase && <p role="alert" className="my-4 border-2 border-red-800 p-3">Supabase tidak dikonfigurasi.</p>}
    <button type="button" disabled={!supabase || busy} onClick={check} className="my-5 bg-[#8C0F15] px-4 py-3 font-bold text-white disabled:opacity-50">{busy ? 'Memeriksa…' : 'Uji baca tabel'}</button>
    <ul className="grid gap-2">{TABLES.map(table => {
      const result = results[table]
      return <li key={table} className="border-2 border-[#4A070A] bg-white p-3"><strong>{table}</strong>: {result?.state || 'Belum diuji'}{result?.message && <p className="mt-1">{result.message}</p>}</li>
    })}</ul>
    <p className="mt-5 text-sm">Tidak ada isi row, key, password, atau detail respons sensitif yang ditampilkan. Untuk pemeriksaan tabel ber-RLS staf, login dahulu melalui /admin/login.</p>
  </main>
}
