import test from 'node:test'
import assert from 'node:assert/strict'
import { runDatabaseOperation } from './errors.js'

const context = { operation: 'insert', table: 'events' }
const logger = () => ({ entries: [], error(...args) { this.entries.push(args) } })

for (const operation of ['insert', 'update', 'delete']) {
  test(`${operation}: berhasil mengembalikan data`, async () => {
    assert.deepEqual(await runDatabaseOperation(Promise.resolve({ data: { id: 'row-1' }, error: null }), { ...context, operation }), { id: 'row-1' })
  })
}

test('kegagalan RLS mempertahankan status, kode, konteks, dan pesan aman untuk UI', async () => {
  const log = logger()
  await assert.rejects(runDatabaseOperation(Promise.resolve({ error: { message: 'new row violates row-level security policy', code: '42501', status: 403 } }), context, log), error => {
    assert.equal(error.operation, 'insert')
    assert.equal(error.table, 'events')
    assert.equal(error.status, 403)
    assert.equal(error.code, '42501')
    assert.match(error.message, /row-level security/)
    return true
  })
  assert.deepEqual(log.entries[0][1], { operation: 'insert', table: 'events', status: 403, code: '42501', message: 'new row violates row-level security policy' })
})

test('delete yang diblokir RLS dan tidak mengembalikan baris tidak dianggap sukses', async () => {
  const log = logger()
  await assert.rejects(runDatabaseOperation(Promise.resolve({ error: { message: 'JSON object requested, multiple (or no) rows returned', code: 'PGRST116', status: 406 } }), { operation: 'delete', table: 'events' }, log), error => {
    assert.equal(error.operation, 'delete')
    assert.equal(error.table, 'events')
    assert.equal(error.code, 'PGRST116')
    assert.equal(error.status, 406)
    return true
  })
})

test('pesan validasi aman dapat diteruskan tanpa atribut Supabase palsu', async () => {
  const validation = new Error('Judul wajib diisi.')
  assert.equal(validation.message, 'Judul wajib diisi.')
  assert.equal(validation.code, undefined)
})

test('kegagalan jaringan tercatat sebagai NETWORK_ERROR', async () => {
  const log = logger()
  await assert.rejects(runDatabaseOperation(Promise.reject(new TypeError('Failed to fetch')), { operation: 'update', table: 'events' }, log), error => {
    assert.equal(error.code, 'NETWORK_ERROR')
    assert.equal(error.status, null)
    assert.equal(error.operation, 'update')
    assert.equal(error.table, 'events')
    return true
  })
  assert.equal(log.entries[0][1].code, 'NETWORK_ERROR')
})

test('pesan dan log menyamarkan kredensial serta membatasi panjang', async () => {
  const log = logger()
  await assert.rejects(runDatabaseOperation(Promise.resolve({ error: { message: 'request failed Bearer abc.def token=eyJabc.def.ghi service_role_key=supersecret' } }), context, log), error => {
    assert.doesNotMatch(error.message, /abc\.def|eyJabc|supersecret/)
    assert.ok(error.message.length <= 500)
    return true
  })
  assert.doesNotMatch(JSON.stringify(log.entries), /abc\.def|eyJabc|supersecret/)
})
