// Dipanggil otomatis sekali sehari oleh Vercel Cron (lihat "crons" di vercel.json)
// agar project Supabase paket Free tidak dianggap tidak aktif. JANGAN DIHAPUS.
export default async function handler(req, res) {
  const url = process.env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) {
    return res.status(500).json({ ok: false, error: 'Variabel Supabase belum diisi di Vercel' })
  }

  try {
    const hasil = await Promise.all(
      ['site_settings', 'events', 'explores'].map(async (tabel) => {
        const r = await fetch(`${url}/rest/v1/${tabel}?select=*&limit=1`, {
          headers: { apikey: key },
        })
        return { tabel, status: r.status }
      }),
    )
    const ok = hasil.every((h) => h.status === 200)
    res.setHeader('Cache-Control', 'no-store')
    return res.status(ok ? 200 : 502).json({ ok, hasil })
  } catch {
    return res.status(502).json({ ok: false, error: 'Supabase tidak bisa dihubungi' })
  }
}
