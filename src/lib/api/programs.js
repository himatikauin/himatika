import { client, unwrap, runDatabaseOperation, text, cleanUrlList, cleanChoice, cleanSortOrder, nextSortOrder, cleanupUnused } from './shared'

export const PROGRAM_STATUSES = ['planned', 'ongoing', 'done']
export const PROGRAM_STATUS_LABELS = { planned: 'Direncanakan', ongoing: 'Berjalan', done: 'Terlaksana' }

export function mapProgram(row) {
  return {
    id: row.id,
    departmentId: row.department_id,
    title: row.title,
    description: row.description || '',
    period: row.period || '',
    status: row.status,
    achievement: row.achievement || '',
    eventId: row.event_id || null,
    ukbId: row.ukb_id || null,
    gallery: row.gallery_urls || [],
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

// departmentId opsional: tanpa itu, semua program.
export async function selectPrograms({ departmentId } = {}) {
  let query = client().from('programs').select('*')
  if (departmentId) query = query.eq('department_id', departmentId)
  const rows = unwrap(await query.order('sort_order', { ascending: true }).order('created_at', { ascending: true }))
  return (rows || []).map(mapProgram)
}
export const fetchAdminPrograms = selectPrograms

export async function saveProgram(input) {
  const sb = client()
  const title = text(input.title)
  if (!title) throw new Error('Judul program kerja wajib diisi.')
  if (!input.departmentId) throw new Error('Pilih bidang untuk program kerja ini.')

  const row = {
    department_id: input.departmentId,
    title,
    description: text(input.description),
    period: text(input.period),
    status: cleanChoice(input.status || 'planned', PROGRAM_STATUSES, 'Status program'),
    achievement: text(input.achievement),
    event_id: input.eventId ? input.eventId : null,
    gallery_urls: cleanUrlList(input.gallery, 'URL dokumentasi'),
  }
  if (input.ukbId !== undefined) row.ukb_id = input.ukbId || null
  const sort = cleanSortOrder(input.sortOrder)

  if (input.id) {
    const old = unwrap(await sb.from('programs').select('gallery_urls').eq('id', input.id).maybeSingle(), { operation: 'select-before-update', table: 'programs' })
    if (sort !== undefined) row.sort_order = sort
    const saved = await runDatabaseOperation(sb.from('programs').update(row).eq('id', input.id).select().single(), { operation: 'update', table: 'programs' })
    if (old) await cleanupUnused(old.gallery_urls || [], row.gallery_urls)
    return mapProgram(saved)
  }
  row.sort_order = sort !== undefined ? sort : await nextSortOrder('programs', 'last')
  return mapProgram(await runDatabaseOperation(sb.from('programs').insert(row).select().single(), { operation: 'insert', table: 'programs' }))
}

export async function removeProgram(id) {
  const sb = client()
  const old = unwrap(await sb.from('programs').select('gallery_urls').eq('id', id).maybeSingle(), { operation: 'select-before-delete', table: 'programs' })
  await runDatabaseOperation(sb.from('programs').delete().eq('id', id).select('id').single(), { operation: 'delete', table: 'programs' })
  if (old) await cleanupUnused(old.gallery_urls || [], [])
}
