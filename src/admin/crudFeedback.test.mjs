import test from 'node:test'
import assert from 'node:assert/strict'
import { runCrudAction } from './crudFeedback.js'

test('UI submit berhasil menampilkan status sukses setelah refresh', async () => {
  const result = await runCrudAction({ name: 'Acara', operation: 'insert', perform: async () => {}, reload: async () => {} })
  assert.deepEqual(result, { ok: true, notice: 'Acara berhasil disimpan.' })
})

test('UI menampilkan pesan RLS asli yang sudah disanitasi', async () => {
  const result = await runCrudAction({ name: 'Acara', operation: 'update', perform: async () => { throw new Error('new row violates row-level security policy') }, reload: async () => {} })
  assert.deepEqual(result, { ok: false, error: 'new row violates row-level security policy' })
})

test('UI melaporkan delete yang tidak menghapus baris sebagai gagal', async () => {
  const result = await runCrudAction({ name: 'Acara', operation: 'delete', perform: async () => { throw new Error('JSON object requested, no rows returned (PGRST116)') }, reload: async () => {} })
  assert.deepEqual(result, { ok: false, error: 'JSON object requested, no rows returned (PGRST116)' })
})

test('UI menampilkan kegagalan validasi dan jaringan, tidak menyatakan sukses', async () => {
  for (const message of ['Judul wajib diisi.', 'Failed to fetch']) {
    const result = await runCrudAction({ name: 'UKB', operation: 'insert', perform: async () => { throw new Error(message) }, reload: async () => {} })
    assert.deepEqual(result, { ok: false, error: message })
  }
})

test('UI membedakan mutasi sukses dari kegagalan memuat ulang daftar', async () => {
  const result = await runCrudAction({ name: 'Bidang', operation: 'delete', perform: async () => {}, reload: async () => { throw new Error('fetch') } })
  assert.deepEqual(result, { ok: true, notice: 'Bidang berhasil dihapus, tetapi daftar gagal dimuat ulang.' })
})
