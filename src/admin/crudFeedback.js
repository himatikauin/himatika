export function operationSuccessMessage(name, operation) {
  return operation === 'delete' ? `${name} berhasil dihapus.` : `${name} berhasil disimpan.`
}

export function operationFailureMessage(error, fallback = 'Operasi gagal.') {
  return error?.message || fallback
}

export function reloadFailureMessage(name, operation) {
  const verb = operation === 'delete' ? 'dihapus' : 'disimpan'
  return `${name} berhasil ${verb}, tetapi daftar gagal dimuat ulang.`
}

export async function runCrudAction({ name, operation, perform, reload }) {
  try {
    await perform()
  } catch (error) {
    return { ok: false, error: operationFailureMessage(error, `${name} gagal ${operation === 'delete' ? 'dihapus' : 'disimpan'}.`) }
  }
  let reloaded = true
  try { await reload() } catch { reloaded = false }
  return {
    ok: true,
    notice: reloaded ? operationSuccessMessage(name, operation) : reloadFailureMessage(name, operation),
  }
}
