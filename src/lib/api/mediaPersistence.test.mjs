import test from 'node:test'
import assert from 'node:assert/strict'
import { persistUploadedMedia } from './mediaPersistence.js'

const asset = { fileId: 'imagekit-file-id', url: 'https://ik.test/uploads/site/file.webp', path: '/uploads/site/file.webp', folder: 'site' }

function client({ insertError = null, retryResult = { data: { file_id: asset.fileId, url: asset.url }, error: null }, existingResult = { data: null, error: null } } = {}) {
  const calls = []
  return {
    calls,
    from(table) {
      assert.equal(table, 'media_assets')
      return {
        async insert(row) { calls.push(['insert', row]); return { error: insertError } },
        upsert(row, options) {
          calls.push(['upsert', row, options])
          return { select() { return { maybeSingle: async () => retryResult } } }
        },
        select() {
          return { eq(field, value) {
            calls.push(['lookup', field, value])
            return { maybeSingle: async () => existingResult }
          } }
        },
      }
    },
  }
}

test('media metadata persists on first insert', async () => {
  const sb = client()
  await persistUploadedMedia(sb, asset)
  assert.equal(sb.calls.length, 1)
  assert.equal(sb.calls[0][0], 'insert')
})

test('media metadata retries idempotently without uploading bytes again', async () => {
  const sb = client({ insertError: { code: 'network' } })
  await persistUploadedMedia(sb, asset)
  assert.equal(sb.calls[1][0], 'upsert')
  assert.deepEqual(sb.calls[1][2], { onConflict: 'file_id', ignoreDuplicates: true })
})

test('media metadata recognizes a prior insert whose response was lost', async () => {
  const sb = client({
    insertError: { code: 'network' },
    retryResult: { data: null, error: null },
    existingResult: { data: { file_id: asset.fileId, url: asset.url }, error: null },
  })
  await persistUploadedMedia(sb, asset)
  assert.equal(sb.calls[2][0], 'lookup')
})

test('media metadata failure is explicit and does not suggest re-uploading the image', async () => {
  const sb = client({
    insertError: { code: 'network' },
    retryResult: { data: null, error: { code: 'network' } },
    existingResult: { data: null, error: { code: 'network' } },
  })
  await assert.rejects(persistUploadedMedia(sb, asset), /Jangan unggah ulang file/)
})
