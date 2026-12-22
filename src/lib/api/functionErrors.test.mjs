import test from 'node:test'
import assert from 'node:assert/strict'
import { describeFunctionError } from './functionErrors.js'

test('FunctionsFetchError membedakan kegagalan jaringan/CORS tanpa detail sensitif', async () => {
  assert.deepEqual(await describeFunctionError({ name: 'FunctionsFetchError', message: 'Failed to send a request to the Edge Function' }), {
    code: 'FunctionsFetchError',
    status: null,
    message: 'Browser gagal menghubungi Edge Function. Periksa CORS origin dan koneksi jaringan.',
  })
})

test('FunctionsRelayError dibedakan dari fetch/CORS', async () => {
  const result = await describeFunctionError({ name: 'FunctionsRelayError', message: 'relay internal' })
  assert.equal(result.code, 'FunctionsRelayError')
  assert.match(result.message, /relay gagal/)
})

test('FunctionsHttpError mempertahankan pesan function yang aman dan status HTTP', async () => {
  const context = new Response(JSON.stringify({ error: 'Hanya staf HIMATIKA yang boleh mengunggah.' }), { status: 403 })
  const result = await describeFunctionError({ name: 'FunctionsHttpError', message: 'non-2xx response', context })
  assert.deepEqual(result, {
    code: 'FunctionsHttpError',
    status: 403,
    message: 'Hanya staf HIMATIKA yang boleh mengunggah. (HTTP 403)',
  })
})

test('error tak dikenal tetap disanitasi', async () => {
  const result = await describeFunctionError({ name: 'TypeError', message: 'token=do-not-show' })
  assert.equal(result.code, 'FunctionRequestError')
  assert.doesNotMatch(result.message, /do-not-show/)
})
