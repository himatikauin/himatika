import { client, unwrap, runDatabaseOperation, text, cleanUrl, cleanUrlList, cleanDate, cleanChoice, cleanSortOrder, nextSortOrder, cleanupUnused } from './shared'

export const EVENT_STATUSES = ['active', 'archived']

export function mapEvent(row) {
  return {
    id: row.id,
    slug: row.slug || '',
    title: row.title,
    theme: row.theme || '',
    category: row.category || '',
    eventDate: row.event_date || null,
    dateLabel: row.date_label || '',
    location: row.location || '',
    description: row.description || '',
    objectives: row.objectives || [],
    eventTime: row.event_time || '',
    participants: row.participants || '',
    highlights: row.highlights || [],
    contact: row.contact || '',
    coverUrl: row.cover_url || '',
    logoUrl: row.logo_url || '',
    gallery: row.gallery_urls || [],
    aftermovieUrl: row.aftermovie_url || '',
    registrationUrl: row.registration_url || '',
    registrationOpen: Boolean(row.registration_open),
    volunteerUrl: row.volunteer_url || '',
    volunteerOpen: Boolean(row.volunteer_open),
    status: row.status,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

// ---------- Aturan tampilan publik ----------

// Tanggal hari ini (YYYY-MM-DD) menurut WIB, agar event hari-H masih dianggap "mendatang".
export function todayJakarta(now = new Date()) {
  return now.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })
}

// Mendatang = punya tanggal dan tanggal >= hari ini. Selain itu (termasuk tanpa tanggal) = dokumentasi.
export function isUpcoming(event, now = new Date()) {
  return Boolean(event.eventDate) && event.eventDate >= todayJakarta(now)
}

// Tombol "Daftar" hanya untuk event mendatang yang pendaftarannya dibuka dan punya tautan.
export function canRegister(event, now = new Date()) {
  return isUpcoming(event, now) && event.registrationOpen && Boolean(event.registrationUrl)
}

// Pendaftaran volunteer/panitia bersifat opsional dan terpisah dari pendaftaran peserta.
export function canVolunteer(event, now = new Date()) {
  return isUpcoming(event, now) && event.volunteerOpen && Boolean(event.volunteerUrl)
}

// Slug URL: huruf kecil, angka, dan tanda hubung (mis. "GAMMA FEST 2026" -> "gamma-fest-2026").
export function slugify(value) {
  return text(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Memisahkan event publik: mendatang (terdekat dulu) dan dokumentasi (terbaru dulu, lalu sort_order).
export function groupEvents(events, now = new Date()) {
  const upcoming = events.filter(e => isUpcoming(e, now)).sort((a, b) => a.eventDate.localeCompare(b.eventDate))
  const documentation = events
    .filter(e => !isUpcoming(e, now))
    .sort((a, b) => (b.eventDate || '').localeCompare(a.eventDate || '') || a.sortOrder - b.sortOrder)
  return { upcoming, documentation }
}

// ---------- Query ----------

export async function selectEvents({ includeArchived = false } = {}) {
  let query = client().from('events').select('*')
  if (!includeArchived) query = query.eq('status', 'active')
  const rows = unwrap(await query.order('sort_order', { ascending: true }).order('created_at', { ascending: true }))
  return (rows || []).map(mapEvent)
}

// Satu acara publik berdasarkan slug (hanya status 'active'); null bila tidak ada.
export async function selectEventBySlug(slug) {
  const key = slugify(slug)
  if (!key) return null
  const row = unwrap(await client().from('events').select('*').eq('slug', key).eq('status', 'active').maybeSingle())
  return row ? mapEvent(row) : null
}

export const fetchAdminEvents = () => selectEvents({ includeArchived: true })

const FILE_COLUMNS = 'cover_url, logo_url, gallery_urls'
const filesOf = row => [row.cover_url, row.logo_url, ...(row.gallery_urls || [])]

export async function saveEvent(input) {
  const sb = client()
  const title = text(input.title)
  if (!title) throw new Error('Judul event wajib diisi.')

  const gallery = cleanUrlList(input.gallery, 'URL galeri')
  const registrationUrl = cleanUrl(input.registrationUrl, 'URL pendaftaran')
  const registrationOpen = Boolean(input.registrationOpen)
  if (registrationOpen && !registrationUrl) throw new Error('Isi URL pendaftaran sebelum membuka pendaftaran.')
  const volunteerUrl = cleanUrl(input.volunteerUrl, 'URL pendaftaran volunteer')
  const volunteerOpen = Boolean(input.volunteerOpen)
  if (volunteerOpen && !volunteerUrl) throw new Error('Isi URL volunteer sebelum membuka pendaftaran volunteer.')

  // Slug: dari input, atau dari judul bila kosong. Bila tetap kosong, database mengisinya otomatis.
  const slug = slugify(input.slug) || slugify(title)
  if (text(input.slug) && slugify(input.slug) !== text(input.slug)) {
    throw new Error('Slug hanya boleh huruf kecil, angka, dan tanda hubung (mis. gamma-fest-2026).')
  }

  const row = {
    title,
    slug,
    theme: text(input.theme),
    category: text(input.category),
    event_date: cleanDate(input.eventDate, 'Tanggal event'),
    date_label: text(input.dateLabel),
    location: text(input.location),
    description: text(input.description),
    objectives: (input.objectives || []).map(text).filter(Boolean),
    event_time: text(input.eventTime),
    participants: text(input.participants),
    highlights: (input.highlights || []).map(text).filter(Boolean),
    contact: text(input.contact),
    cover_url: cleanUrl(input.coverUrl, 'URL poster'),
    logo_url: cleanUrl(input.logoUrl, 'URL logo'),
    gallery_urls: gallery,
    aftermovie_url: cleanUrl(input.aftermovieUrl, 'URL aftermovie'),
    registration_url: registrationUrl,
    registration_open: registrationOpen,
    volunteer_url: volunteerUrl,
    volunteer_open: volunteerOpen,
    status: cleanChoice(input.status || 'active', EVENT_STATUSES, 'Status event'),
  }
  const sort = cleanSortOrder(input.sortOrder)

  if (input.id) {
    const old = await runDatabaseOperation(sb.from('events').select(FILE_COLUMNS).eq('id', input.id).maybeSingle(), { operation: 'select-before-update', table: 'events' })
    if (sort !== undefined) row.sort_order = sort
    const saved = await runDatabaseOperation(sb.from('events').update(row).eq('id', input.id).select().single(), { operation: 'update', table: 'events' })
    if (old) await cleanupUnused(filesOf(old), filesOf(row))
    return mapEvent(saved)
  }

  row.sort_order = sort !== undefined ? sort : await nextSortOrder('events', 'last')
  return mapEvent(await runDatabaseOperation(sb.from('events').insert(row).select().single(), { operation: 'insert', table: 'events' }))
}

export async function removeEvent(id) {
  const sb = client()
  const old = await runDatabaseOperation(sb.from('events').select(FILE_COLUMNS).eq('id', id).maybeSingle(), { operation: 'select-before-delete', table: 'events' })
  await runDatabaseOperation(sb.from('events').delete().eq('id', id).select('id').single(), { operation: 'delete', table: 'events' })
  if (old) await cleanupUnused(filesOf(old), [])
}
