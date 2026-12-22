import { client, unwrap, runDatabaseOperation, text, cleanUrl, cleanUrlList, cleanSortOrder, nextSortOrder, cleanupUnused } from './shared'

export function mapUkb(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.name || '',
    formerName: row.former_name || '',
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
  const code = text(input.code).toUpperCase()
  if (!/^[A-Z0-9]{2,10}$/.test(code)) throw new Error('Kode UKB harus 2–10 huruf/angka, mis. PO atau PPM.')

  const row = {
    code,
    name: text(input.name),
    former_name: text(input.formerName),
    description: text(input.description),
    cover_url: cleanUrl(input.coverUrl, 'URL sampul'),
    gallery_urls: cleanUrlList(input.gallery, 'URL dokumentasi'),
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
