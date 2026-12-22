// Jalankan dari root proyek: node --test src/lib/api/organization.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const out = join(root, 'node_modules', '.cache', 'himatika-organization-bundle.mjs')
await build({
  stdin: { contents: `export { mapDepartment } from './src/lib/api/organization.js'`, resolveDir: root, loader: 'js' },
  bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error',
  define: { 'import.meta.env': '{}' }, // tanpa env: klien Supabase null, cukup untuk menguji pemetaan
})
const { mapDepartment } = await import(pathToFileURL(out).href)

test('mapDepartment: membawa logo dan foto grup', () => {
  const d = mapDepartment({ id: '1', slug: 'kp', kind: 'bidang', name: 'KP', logo_url: 'https://x/l.png', photo_url: 'https://x/g.png', sort_order: 1 })
  assert.equal(d.logoUrl, 'https://x/l.png')
  assert.equal(d.photoUrl, 'https://x/g.png')
})

test('mapDepartment: foto kosong atau belum ada kolomnya menjadi string kosong', () => {
  assert.equal(mapDepartment({ id: '1', name: 'DPH', photo_url: '' }).photoUrl, '')
  assert.equal(mapDepartment({ id: '1', name: 'DPH' }).photoUrl, '')
})
