import { client, unwrap, runDatabaseOperation, text, cleanUrl, cleanDate, cleanChoice, cleanSortOrder, nextSortOrder, cleanupUnused } from './shared'

export const EXPLORE_STATUSES = ['draft', 'published']

export function mapExplore(row) {
  return {
    id: row.id,
    title: row.title,
    tag: row.tag || '',
    thumbnailUrl: row.thumbnail_url || '',
    link: row.link,
    timeLabel: row.time_label || '',
    publishedAt: row.published_at || null,
    status: row.status,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function selectExplores({ includeDrafts = false } = {}) {
  let query = client().from('explores').select('*')
  if (!includeDrafts) query = query.eq('status', 'published')
  const rows = unwrap(await query.order('sort_order', { ascending: true }).order('created_at', { ascending: false }))
  return (rows || []).map(mapExplore)
}

export const fetchAdminExplores = () => selectExplores({ includeDrafts: true })

export async function saveExplore(input) {
  const sb = client()
  const title = text(input.title)
  if (!title) throw new Error('Judul wajib diisi.')

  const row = {
    title,
    tag: text(input.tag),
    thumbnail_url: cleanUrl(input.thumbnailUrl, 'URL thumbnail'),
    link: cleanUrl(input.link, 'Tautan konten', { required: true }),
    time_label: text(input.timeLabel),
    published_at: cleanDate(input.publishedAt, 'Tanggal terbit'),
    status: cleanChoice(input.status || 'published', EXPLORE_STATUSES, 'Status konten'),
  }
  const sort = cleanSortOrder(input.sortOrder)

  if (input.id) {
    const old = await runDatabaseOperation(sb.from('explores').select('thumbnail_url').eq('id', input.id).maybeSingle(), { operation: 'select-before-update', table: 'explores' })
    if (sort !== undefined) row.sort_order = sort
    const saved = await runDatabaseOperation(sb.from('explores').update(row).eq('id', input.id).select().single(), { operation: 'update', table: 'explores' })
    if (old) await cleanupUnused([old.thumbnail_url], [row.thumbnail_url])
    return mapExplore(saved)
  }

  // Konten baru tampil paling awal (urutan ascending => nilai terkecil).
  row.sort_order = sort !== undefined ? sort : await nextSortOrder('explores', 'first')
  return mapExplore(await runDatabaseOperation(sb.from('explores').insert(row).select().single(), { operation: 'insert', table: 'explores' }))
}

export async function removeExplore(id) {
  const sb = client()
  const old = await runDatabaseOperation(sb.from('explores').select('thumbnail_url').eq('id', id).maybeSingle(), { operation: 'select-before-delete', table: 'explores' })
  await runDatabaseOperation(sb.from('explores').delete().eq('id', id).select('id').single(), { operation: 'delete', table: 'explores' })
  if (old) await cleanupUnused([old.thumbnail_url], [])
}

// ---------- Filter kategori (Eksplorasi) ----------
// Kategori diturunkan dari kolom `tag`. Pencocokan tidak membedakan huruf besar/kecil,
// jadi "Artikel" dan "artikel" dihitung sebagai satu kategori.
const tagKey = tag => text(tag).toLowerCase()

// Daftar kategori untuk chip filter: [{ key, label, count }], terbanyak lebih dulu.
export function exploreCategories(explores) {
  const map = new Map()
  for (const item of explores) {
    const key = tagKey(item.tag)
    if (!key) continue
    const entry = map.get(key)
    if (entry) entry.count += 1
    else map.set(key, { key, label: text(item.tag), count: 1 })
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'id'))
}

// Menyaring daftar eksplorasi. category 'all' = semua; query mencari pada judul dan tag.
export function filterExplores(explores, { category = 'all', query = '' } = {}) {
  const q = text(query).toLowerCase()
  return explores.filter(item => {
    const matchCategory = category === 'all' || tagKey(item.tag) === category
    const matchQuery = !q || item.title.toLowerCase().includes(q) || tagKey(item.tag).includes(q)
    return matchCategory && matchQuery
  })
}

// Tata letak grid Eksplorasi di desktop: kolom x baris. Item di atas batas ini dibagi per halaman.
export const EXPLORE_GRID = { columns: 4, rows: 2 }
export const EXPLORE_PAGE_SIZE = EXPLORE_GRID.columns * EXPLORE_GRID.rows
