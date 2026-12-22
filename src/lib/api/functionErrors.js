import { sanitizeErrorMessage } from './errors.js'

export async function describeFunctionError(error) {
  const code = ['FunctionsFetchError', 'FunctionsRelayError', 'FunctionsHttpError'].includes(error?.name)
    ? error.name
    : 'FunctionRequestError'
  const rawStatus = error?.context?.status
  const status = rawStatus !== null && rawStatus !== undefined && Number.isFinite(Number(rawStatus))
    ? Number(rawStatus)
    : null
  let detail = ''

  if (code === 'FunctionsHttpError') {
    try {
      const body = await error.context?.clone?.().json()
      if (typeof body?.error === 'string') detail = body.error
    } catch {
      // Gunakan pesan SDK bila body bukan JSON yang dapat dibaca.
    }
  }

  let message
  if (code === 'FunctionsFetchError') {
    message = 'Browser gagal menghubungi Edge Function. Periksa CORS origin dan koneksi jaringan.'
  } else if (code === 'FunctionsRelayError') {
    message = 'Supabase Edge Function relay gagal meneruskan request.'
  } else {
    message = sanitizeErrorMessage(detail || error?.message || 'Permintaan Edge Function gagal.')
  }
  if (status !== null && !message.includes(String(status))) message += ` (HTTP ${status})`

  return { code, status, message: sanitizeErrorMessage(message) }
}
