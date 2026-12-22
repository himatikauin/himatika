// Jalankan: node --test scripts/verify-imagekit-assets.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { expectedAssets, checkAssets } from './verify-imagekit-assets.mjs'

test('daftar yang diharapkan: 73 file, tanpa duplikat, sesuai struktur folder', () => {
  const p = expectedAssets()
  assert.equal(p.length, 73)
  assert.equal(new Set(p).size, 73)
  assert.equal(p.filter(x => x.startsWith('/assets/bidang/logo/')).length, 9)
  assert.equal(p.filter(x => x.startsWith('/assets/bidang/pic/')).length, 10)
  assert.equal(p.filter(x => x.startsWith('/assets/brand/')).length, 9)
  assert.equal(p.filter(x => x.startsWith('/assets/event/')).length, 42)
  assert.equal(p.filter(x => x.startsWith('/assets/other/')).length, 3)
  assert.ok(p.includes('/assets/bidang/pic/grup_dph.png') && p.includes('/assets/other/kabinetEsca_jpg.png') && p.includes('/assets/event/gamma/12.webp'))
})

function serve(handler) {
  return new Promise(resolve => { const s = http.createServer(handler).listen(0, '127.0.0.1', () => resolve(s)) })
}

test('checkAssets: melaporkan file yang hilang (404) dan yang ada', async () => {
  const all = expectedAssets()
  const gone = new Set(['/assets/other/mainHero.webp', '/assets/event/gamma/7.webp'])
  const s = await serve((req, res) => { res.statusCode = gone.has(req.url) ? 404 : 200; res.end() })
  try {
    const r = await checkAssets({ endpoint: `http://127.0.0.1:${s.address().port}/`, paths: all })
    assert.equal(r.total, 73); assert.equal(r.ok, 71)
    assert.deepEqual(r.missing, ['/assets/event/gamma/7.webp', '/assets/other/mainHero.webp'])
    assert.deepEqual(r.errors, [])
  } finally { s.close() }
})

test('checkAssets: semua ada -> tidak ada yang hilang', async () => {
  const s = await serve((req, res) => { res.statusCode = 200; res.end() })
  try {
    const r = await checkAssets({ endpoint: `http://127.0.0.1:${s.address().port}`, paths: expectedAssets() })
    assert.equal(r.ok, 73); assert.equal(r.missing.length, 0); assert.equal(r.errors.length, 0)
  } finally { s.close() }
})

test('checkAssets: server error dan jaringan mati dibedakan dari 404', async () => {
  const s = await serve((req, res) => { res.statusCode = 500; res.end() })
  const port = s.address().port
  try {
    const r = await checkAssets({ endpoint: `http://127.0.0.1:${port}`, paths: ['/a.webp'] })
    assert.deepEqual(r.missing, []); assert.match(r.errors[0], /HTTP 500/)
  } finally { s.close() }
  const dead = await checkAssets({ endpoint: `http://127.0.0.1:${port}`, paths: ['/a.webp'], timeoutMs: 2000 })
  assert.equal(dead.ok, 0); assert.equal(dead.missing.length, 0); assert.equal(dead.errors.length, 1)
})
