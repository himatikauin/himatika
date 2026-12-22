// Memeriksa bahwa semua file ImageKit yang dirujuk situs benar-benar ada di akun.
// Hanya memakai endpoint PUBLIK (HEAD ke URL gambar); TIDAK memerlukan private key.
//
//   node scripts/verify-imagekit-assets.mjs
//   node scripts/verify-imagekit-assets.mjs --endpoint=https://ik.imagekit.io/sp33ajhm6
//
// Keluar dengan kode 1 bila ada file yang hilang. Daftar mengikuti docs/IMAGEKIT_ASSETS.md.
import { pathToFileURL } from 'node:url'

export const BIDANG_CODES = ['kp', 'pao', 'pi', 'pkeak', 'pkw', 'pm', 'po', 'ppm', 'ps']
export const EVENT_FOLDERS = { absolute: 5, gamma: 12, himaabdi: 5, stukom: 10, teorema: 10 }
export const BRAND_FILES = [
  'logo_himatika_plain.webp', 'logo_himatika_round.webp', 'logo_kabinet_plain.webp', 'logo_kabinet_round.webp',
  'logo_KB-1.webp', 'logo_KB-2.webp', 'logo_KB-3.webp', 'logo_KB-4.webp', 'logo_uin.webp',
]
export const OTHER_FILES = ['kabinetEsca_jpg.png', 'mainHero.webp', 'matlib.webp']

export function expectedAssets() {
  const paths = []
  for (const c of BIDANG_CODES) paths.push(`/assets/bidang/logo/logo_${c}.png`)
  for (const c of ['dph', ...BIDANG_CODES]) paths.push(`/assets/bidang/pic/grup_${c}.png`)
  for (const f of BRAND_FILES) paths.push(`/assets/brand/${f}`)
  for (const [folder, n] of Object.entries(EVENT_FOLDERS)) for (let i = 1; i <= n; i++) paths.push(`/assets/event/${folder}/${i}.webp`)
  for (const f of OTHER_FILES) paths.push(`/assets/other/${f}`)
  return paths
}

export async function checkAssets({ endpoint, paths = expectedAssets(), fetchImpl = fetch, concurrency = 8, timeoutMs = 15000 }) {
  const base = String(endpoint).replace(/\/+$/, '')
  const missing = []
  const errors = []
  let ok = 0
  let next = 0
  async function worker() {
    while (next < paths.length) {
      const path = paths[next++]
      try {
        const res = await fetchImpl(base + path, { method: 'HEAD', signal: AbortSignal.timeout(timeoutMs) })
        if (res.ok) ok++
        else if (res.status === 404) missing.push(path)
        else errors.push(`${path} -> HTTP ${res.status}`)
      } catch (e) {
        errors.push(`${path} -> ${e.cause?.code || e.name}: ${e.message}`)
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, paths.length) }, worker))
  return { total: paths.length, ok, missing: missing.sort(), errors: errors.sort() }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = process.argv.find(a => a.startsWith('--endpoint='))
  const endpoint = arg ? arg.slice('--endpoint='.length) : (process.env.VITE_IMAGEKIT_URL_ENDPOINT || 'https://ik.imagekit.io/sp33ajhm6')
  console.log(`Memeriksa ${expectedAssets().length} file di ${endpoint} ...`)
  const r = await checkAssets({ endpoint })
  console.log(`Ada: ${r.ok}/${r.total}`)
  if (r.missing.length) console.log('\nHILANG (404):\n' + r.missing.map(p => '  ' + p).join('\n'))
  if (r.errors.length) console.log('\nTIDAK BISA DIPERIKSA (jaringan/server):\n' + r.errors.map(p => '  ' + p).join('\n'))
  if (!r.missing.length && !r.errors.length) console.log('Semua file ada.')
  process.exit(r.missing.length || r.errors.length ? 1 : 0)
}
