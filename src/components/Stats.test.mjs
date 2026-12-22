// Jalankan dari root proyek: node --test src/components/Stats.test.mjs
// Merender Stats dan Profile ke HTML di Node (butuh dependensi terpasang: npm install).
import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('../../', import.meta.url))
// Di dalam node_modules agar `react` bisa ditemukan saat bundel diimpor.
const out = join(root, 'node_modules', '.cache', 'himatika-render-bundle.mjs')
await build({
  stdin: {
    contents: `
      export { default as Stats } from './src/components/Stats.jsx'
      export { default as Profile } from './src/components/Profile.jsx'
      export { buildHomeStats } from './src/lib/api/stats.js'
      export { fallbackSettings } from './src/data/fallback.js'
    `,
    resolveDir: root, loader: 'js',
  },
  bundle: true, format: 'esm', platform: 'node', outfile: out, jsx: 'automatic',
  external: ['react', 'react-dom', 'react/jsx-runtime'], logLevel: 'error',
})
const { Stats, Profile, buildHomeStats, fallbackSettings } = await import(pathToFileURL(out).href)
const React = (await import('react')).default
const { renderToStaticMarkup } = await import('react-dom/server')
const html = el => renderToStaticMarkup(el)

test('Stats: tanpa data tidak merender apa pun', () => {
  assert.equal(html(React.createElement(Stats, { stats: [] })), '')
  assert.equal(html(React.createElement(Stats, { stats: undefined })), '')
})

test('Stats: merender angka, label, dan tanda + berwarna aksen', () => {
  const m = html(React.createElement(Stats, { stats: [{ value: '27+', label: 'Tahun perjalanan' }, { value: '9', label: 'Bidang' }] }))
  assert.match(m, /<dl[^>]*aria-label="Statistik HIMATIKA"/)
  assert.match(m, /<dt[^>]*>Tahun perjalanan<\/dt>/)
  assert.match(m, />27<span class="text-\[#D9782B\]">\+<\/span><\/dd>/)
  assert.match(m, />9<\/dd>/)
  assert.equal((m.match(/<dt/g) || []).length, 2)
})

test('Stats: nilai "+" saja tidak dipecah; teks berisi tag di-escape', () => {
  const m = html(React.createElement(Stats, { stats: [{ value: '+', label: '<b>x</b>' }] }))
  assert.match(m, />\+<\/dd>/)
  assert.ok(!m.includes('<b>x</b>'))
  assert.match(m, /&lt;b&gt;x&lt;\/b&gt;/)
})

test('Beranda (data cadangan): tahun perjalanan + statistik sementara tampil tanpa Supabase', () => {
  const stats = buildHomeStats(fallbackSettings, new Date(2026, 11, 20))
  assert.deepEqual(stats, [
    { value: '27+', label: 'Tahun perjalanan' },
    { value: '50+', label: 'Anggota aktif' },
    { value: '5', label: 'Program unggulan' },
  ])
  const m = html(React.createElement(Profile, { stats }))
  assert.match(m, /Tahun perjalanan/)
  assert.match(m, />27<span/)
})

test('Beranda: bila admin mengosongkan statistik, tahun perjalanan tetap tampil', () => {
  const stats = buildHomeStats({ ...fallbackSettings, stats: [] }, new Date(2026, 11, 20))
  assert.deepEqual(stats, [{ value: '27+', label: 'Tahun perjalanan' }])
  assert.match(html(React.createElement(Profile, { stats })), /Tahun perjalanan/)
})

test('Beranda: statistik admin tampil setelah tahun perjalanan', () => {
  const stats = buildHomeStats({ ...fallbackSettings, stats: [{ value: '50+', label: 'Anggota aktif' }, { value: '5', label: 'Program unggulan' }] }, new Date(2026, 11, 20))
  const m = html(React.createElement(Profile, { stats }))
  const order = ['Tahun perjalanan', 'Anggota aktif', 'Program unggulan'].map(t => m.indexOf(t))
  assert.ok(order.every(i => i > -1) && order[0] < order[1] && order[1] < order[2], order.join())
})

test('Profile tanpa prop stats tidak error dan tidak menampilkan blok statistik', () => {
  const m = html(React.createElement(Profile, {}))
  assert.ok(!m.includes('Statistik HIMATIKA'))
})
