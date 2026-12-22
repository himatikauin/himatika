// Jalankan: node --test supabase/functions/imagekit/handler.test.mjs   (Node >= 22.18, atau tambahkan --experimental-strip-types)
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { handle, UPLOAD_URL } from './handler.ts'

const PRIV = 'private_secret_xyz'
const PUB = 'public_abc'
const FILE = 'a1b2c3d4e5f6a7b8c9d0e1f2'

function make({ staff = true, hasAsset = true, deleteStatus, deleteCheckFails = false, imagekitStatus = 204, authFails = false } = {}) {
  const log = { deleted: [], rowsDeleted: [], fetchCalls: [] }
  const deps = {
    privateKey: PRIV, publicKey: PUB, now: () => 1_700_000_000_000, uuid: () => 'tok-123',
    fetchFn: async (url, init) => { log.fetchCalls.push({ url, init }); return new Response(null, { status: imagekitStatus }) },
    forUser: async auth => {
      if (authFails) throw new Error('bad jwt')
      log.auth = auth
      return {
        isStaff: staff,
        getDeleteStatus: async () => {
          if (deleteCheckFails) throw new Error('reference check failed')
          return deleteStatus || (hasAsset ? 'unused' : 'missing')
        },
        deleteAssetRow: async id => { log.rowsDeleted.push(id) },
      }
    },
  }
  return { deps, log }
}
const post = (body, headers = { Authorization: 'Bearer x' }) =>
  new Request('https://fn.test/imagekit', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) })

test('sign: tanda tangan = HMAC-SHA1(token+expire) dan berumur 5 menit', async () => {
  const { deps } = make()
  const res = await handle(post({ action: 'sign' }), deps)
  assert.equal(res.status, 200)
  const j = await res.json()
  assert.equal(j.expire, 1_700_000_000 + 300)
  assert.equal(j.token, 'tok-123')
  assert.equal(j.signature, createHmac('sha1', PRIV).update('tok-123' + j.expire).digest('hex'))
  assert.equal(j.publicKey, PUB)
  assert.equal(j.uploadUrl, UPLOAD_URL)
})
test('sign: private key TIDAK pernah ada di respons', async () => {
  const { deps } = make()
  const text = await (await handle(post({ action: 'sign' }), deps)).text()
  assert.ok(!text.includes(PRIV))
})
test('sign: setiap permintaan mendapat token berbeda bila uuid berbeda', async () => {
  const a = make(); let n = 0; a.deps.uuid = () => 'tok-' + ++n
  const r1 = await (await handle(post({ action: 'sign' }), a.deps)).json()
  const r2 = await (await handle(post({ action: 'sign' }), a.deps)).json()
  assert.notEqual(r1.token, r2.token); assert.notEqual(r1.signature, r2.signature)
})
test('tanpa Authorization -> 401', async () => {
  assert.equal((await handle(post({ action: 'sign' }, {}), make().deps)).status, 401)
})
test('JWT tidak valid -> 401', async () => {
  assert.equal((await handle(post({ action: 'sign' }), make({ authFails: true }).deps)).status, 401)
})
test('bukan staf -> 403 (tidak ada tanda tangan)', async () => {
  const res = await handle(post({ action: 'sign' }), make({ staff: false }).deps)
  assert.equal(res.status, 403)
  assert.ok(!(await res.text()).includes('signature'))
})
test('header Authorization diteruskan apa adanya ke pengecekan staf', async () => {
  const { deps, log } = make(); await handle(post({ action: 'sign' }, { Authorization: 'Bearer abc.def' }), deps)
  assert.equal(log.auth, 'Bearer abc.def')
})
test('delete: file terdaftar -> DELETE ke ImageKit dengan Basic auth, lalu catatan dihapus', async () => {
  const { deps, log } = make()
  const res = await handle(post({ action: 'delete', fileId: FILE }), deps)
  assert.equal(res.status, 200)
  assert.equal(log.fetchCalls[0].url, `https://api.imagekit.io/v1/files/${FILE}`)
  assert.equal(log.fetchCalls[0].init.method, 'DELETE')
  assert.equal(log.fetchCalls[0].init.headers.Authorization, 'Basic ' + Buffer.from(PRIV + ':').toString('base64'))
  assert.deepEqual(log.rowsDeleted, [FILE])
})
test('delete: file tak terdaftar -> 404 dan ImageKit tidak dihubungi', async () => {
  const { deps, log } = make({ hasAsset: false })
  assert.equal((await handle(post({ action: 'delete', fileId: FILE }), deps)).status, 404)
  assert.equal(log.fetchCalls.length, 0)
})
test('delete: file yang masih dipakai konten -> 409 tanpa menghubungi ImageKit', async () => {
  const { deps, log } = make({ deleteStatus: 'referenced' })
  const res = await handle(post({ action: 'delete', fileId: FILE }), deps)
  assert.equal(res.status, 409)
  assert.deepEqual(log.fetchCalls, [])
  assert.deepEqual(log.rowsDeleted, [])
})
test('delete: gagal memeriksa referensi -> 503 dan tidak menghubungi ImageKit', async () => {
  const { deps, log } = make({ deleteCheckFails: true })
  const res = await handle(post({ action: 'delete', fileId: FILE }), deps)
  assert.equal(res.status, 503)
  assert.deepEqual(log.fetchCalls, [])
  assert.deepEqual(log.rowsDeleted, [])
})
test('delete: ImageKit 404 (sudah hilang) -> catatan tetap dibersihkan', async () => {
  const { deps, log } = make({ imagekitStatus: 404 })
  assert.equal((await handle(post({ action: 'delete', fileId: FILE }), deps)).status, 200)
  assert.deepEqual(log.rowsDeleted, [FILE])
})
test('delete: ImageKit error 500 -> 502 dan catatan TIDAK dihapus', async () => {
  const { deps, log } = make({ imagekitStatus: 500 })
  const res = await handle(post({ action: 'delete', fileId: FILE }), deps)
  assert.equal(res.status, 502); assert.deepEqual(log.rowsDeleted, [])
  assert.ok(!(await res.text()).includes(PRIV))
})
test('delete: fileId berbahaya (path traversal) -> 400 tanpa panggilan keluar', async () => {
  const { deps, log } = make()
  for (const bad of ['../../v1/accounts', 'abc/def', '', 'a b c d e f g h', 'x'.repeat(100)]) {
    assert.equal((await handle(post({ action: 'delete', fileId: bad }), deps)).status, 400, bad)
  }
  assert.equal(log.fetchCalls.length, 0)
})
test('delete oleh non-staf -> 403, tidak menyentuh ImageKit', async () => {
  const { deps, log } = make({ staff: false })
  assert.equal((await handle(post({ action: 'delete', fileId: FILE }), deps)).status, 403)
  assert.equal(log.fetchCalls.length, 0)
})
test('aksi tak dikenal / JSON rusak / metode salah', async () => {
  const { deps } = make()
  assert.equal((await handle(post({ action: 'drop' }), deps)).status, 400)
  assert.equal((await handle(post('{bukan json'), deps)).status, 400)
  assert.equal((await handle(new Request('https://fn.test/', { method: 'GET' }), deps)).status, 405)
})
test('OPTIONS (CORS preflight) -> 204 dengan header CORS', async () => {
  const res = await handle(new Request('https://fn.test/', { method: 'OPTIONS', headers: { Origin: 'http://127.0.0.1:5173' } }), make().deps)
  assert.equal(res.status, 204)
  assert.ok(res.headers.get('Access-Control-Allow-Headers').includes('authorization'))
})
test('CORS menghapus trailing slash dari origin konfigurasi', async () => {
  const { deps } = make()
  deps.allowedOrigin = 'https://himatika-uinsgd.vercel.app/'
  const res = await handle(new Request('https://fn.test/', { method: 'OPTIONS', headers: { Origin: 'https://himatika-uinsgd.vercel.app' } }), deps)
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'https://himatika-uinsgd.vercel.app')
})
test('CORS mendukung allowlist localhost dan 127.0.0.1', async () => {
  const { deps } = make()
  deps.allowedOrigin = 'https://himatika-uinsgd.vercel.app/, http://localhost:5173, http://127.0.0.1:5173'
  for (const origin of ['http://localhost:5173', 'http://127.0.0.1:5173']) {
    const res = await handle(new Request('https://fn.test/', { method: 'OPTIONS', headers: { Origin: origin } }), deps)
    assert.equal(res.headers.get('Access-Control-Allow-Origin'), origin)
  }
})
test('CORS tidak mengizinkan origin di luar allowlist', async () => {
  const { deps } = make()
  deps.allowedOrigin = 'http://localhost:5173'
  const res = await handle(new Request('https://fn.test/', { method: 'OPTIONS', headers: { Origin: 'http://127.0.0.1:5173' } }), deps)
  assert.equal(res.status, 204)
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), null)
})
test('secret kosong -> 500 jelas, bukan tanda tangan dari kunci kosong', async () => {
  const { deps } = make(); deps.privateKey = ''
  assert.equal((await handle(post({ action: 'sign' }), deps)).status, 500)
})
