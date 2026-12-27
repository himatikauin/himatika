import { client, unwrap, runDatabaseOperation, text, cleanUrl, cleanUrlList, cleanSortOrder, nextSortOrder, cleanupUnused } from './shared'

export function mapUkb(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.name || '',
    formerName: row.former_name || '',
    departmentId: row.department_id || null,
    description: row.description || '',
    coverUrl: row.cover_url || '',
    gallery: row.gallery_urls || [],
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function selectUkb() {
  const rows = unwrap(await client().from('ukb').select('*').order('sort_order', { ascending: true }).order('code'))
  return (rows || []).map(mapUkb)
}

export const fetchAdminUkb = selectUkb

const filesOf = row => [row.cover_url, ...(row.gallery_urls || [])]

export async function saveUkb(input) {
  const sb = client()
  const name = text(input.name)
  if (!name) throw new Error('Nama UKB wajib diisi.')

  const row = {
    name,
    description: text(input.description),
    cover_url: cleanUrl(input.coverUrl, 'URL sampul'),
    gallery_urls: cleanUrlList(input.gallery, 'URL dokumentasi'),
  }
  if (input.formerName !== undefined) row.former_name = text(input.formerName)
  if (input.departmentId !== undefined) row.department_id = input.departmentId || null

  // Kode hanya dipakai untuk alamat halaman. Data lama tetap memakai kodenya.
  if (text(input.code)) {
    row.code = text(input.code).toUpperCase()
    if (!/^[A-Z0-9]{2,10}$/.test(row.code)) throw new Error('Kode UKB harus 2–10 huruf/angka, mis. PO atau PPM.')
  } else if (!input.id) {
    const used = new Set((await selectUkb()).map(item => item.code))
    const base = name.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8).padEnd(2, 'X')
    row.code = base
    for (let n = 2; used.has(row.code); n += 1) row.code = `${base}${n}`
  }
  const sort = cleanSortOrder(input.sortOrder)

  if (input.id) {
    const old = await runDatabaseOperation(sb.from('ukb').select('cover_url, gallery_urls').eq('id', input.id).maybeSingle(), { operation: 'select-before-update', table: 'ukb' })
    if (sort !== undefined) row.sort_order = sort
    const saved = await runDatabaseOperation(sb.from('ukb').update(row).eq('id', input.id).select().single(), { operation: 'update', table: 'ukb' })
    if (old) await cleanupUnused(filesOf(old), filesOf(row))
    return mapUkb(saved)
  }

  row.sort_order = sort !== undefined ? sort : await nextSortOrder('ukb', 'last')
  return mapUkb(await runDatabaseOperation(sb.from('ukb').insert(row).select().single(), { operation: 'insert', table: 'ukb' }))
}

export async function removeUkb(id) {
  const sb = client()
  const old = await runDatabaseOperation(sb.from('ukb').select('cover_url, gallery_urls').eq('id', id).maybeSingle(), { operation: 'select-before-delete', table: 'ukb' })
  await runDatabaseOperation(sb.from('ukb').delete().eq('id', id).select('id').single(), { operation: 'delete', table: 'ukb' })
  if (old) await cleanupUnused(filesOf(old), [])
}
