const SECRET_PATTERNS = [
  /\bBearer\s+[A-Za-z0-9._~+/=-]+/gi,
  /\b(?:access[_-]?token|refresh[_-]?token|token)\b\s*[:=]\s*[^\s,;]+/gi,
  /\b(?:service[_ -]?role[_ -]?key|api[_ -]?key|secret|password)\b\s*[:=]\s*[^\s,;]+/gi,
  /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,
]

export function sanitizeErrorMessage(value) {
  let message = String(value || 'Operasi database gagal.')
  for (const pattern of SECRET_PATTERNS) message = message.replace(pattern, '[redacted]')
  return message.replace(/[\r\n\t]+/g, ' ').slice(0, 500)
}

export function makeOperationError(error, { operation = 'unknown', table = 'unknown' } = {}) {
  const safe = new Error(sanitizeErrorMessage(error?.message))
  safe.name = 'SupabaseOperationError'
  safe.operation = operation
  safe.table = table
  safe.status = error?.status !== null && error?.status !== undefined && Number.isFinite(Number(error.status))
    ? Number(error.status)
    : null
  safe.code = typeof error?.code === 'string' ? error.code.slice(0, 40) : null
  return safe
}

export function reportOperationError(failure, context, logger = console) {
  const error = makeOperationError(failure, context)
  logger.error('Supabase operation failed', {
    operation: error.operation,
    table: error.table,
    status: error.status,
    code: error.code,
    message: error.message,
  })
  return error
}

export async function runDatabaseOperation(query, context, logger = console) {
  let result
  let failure
  try { result = await query; failure = result?.error }
  catch (cause) { failure = { message: cause?.message || 'Network request failed', code: 'NETWORK_ERROR', status: null } }
  if (!failure) return result?.data
  throw reportOperationError(failure, context, logger)
}
