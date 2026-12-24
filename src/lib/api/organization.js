import { client, unwrap, runDatabaseOperation, text, cleanUrl, cleanSortOrder, nextSortOrder, cleanupUnused } from './shared'
import { slugify } from './events'

export const DEPARTMENT_KINDS = ['dph', 'bidang']

// Saran jabatan untuk formulir admin (jabatan tetap teks bebas dan bisa disesuaikan).
export const POSITION_PRESETS = {
  dph: ['Ketua Umum', 'Sekretaris Umum', 'Bendahara Umum'],
  bidang: ['Kepala Bidang', 'Sekretaris Bidang', 'Bendahara Bidang', 'Staff Ahli', 'Staff'],
}

export function mapDepartment(row) {
  return {
    id: row.id,
    slug: row.slug || '',
    kind: row.kind || 'bidang',
    name: row.name,
    description: row.description || '',
    responsibilities: row.responsibilities || [],
    logoUrl: row.logo_url || '',
    photoUrl: row.photo_url || '',
    thumbnailUrl: row.thumbnail_url || '',
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function mapMember(row) {
  return {
    id: row.id,
    name: row.name,
    position: row.position || '',
    departmentId: row.department_id || null,
    period: row.period || '',
    photoUrl: row.photo_url || '',
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

// ---------- Aturan tampilan publik ----------

// Urutan jabatan: pimpinan -> sekretaris -> bendahara -> staff ahli -> lainnya.
// Dipakai agar kepala bidang selalu di atas walau urutan manual belum diatur.
export function positionRank(position) {
  const p = text(position).toLowerCase()
  if (/^(ketua|kepala)/.test(p)) return 1
  if (/^wakil/.test(p)) return 2
  if (/sekretaris|sekum/.test(p)) return 3
  if (/bendahara|bendum/.test(p)) return 4
  if (/sta(f|ff) ahli/.test(p)) return 5
  return 6
}

export function sortMembers(members) {
  return [...members].sort(
    (a, b) =>
      positionRank(a.position) - positionRank(b.position) ||
      a.sortOrder - b.sortOrder ||
      a.name.localeCompare(b.name, 'id')
  )
}

// Item tanpa periode dianggap berlaku untuk semua periode.
const inPeriod = (item, period) => !period || !item.period || item.period === period

// Menyusun data halaman Profil bagian "02 — Meet the People":
//   { dph: {...bidang, members} | null, bidang: [{...bidang, members, programs}] }
export function buildProfile(departments, members, programs = [], period = '') {
  const visibleMembers = members.filter(m => inPeriod(m, period))
  const visiblePrograms = programs.filter(p => inPeriod(p, period))
  const decorate = d => ({
    ...d,
    members: sortMembers(visibleMembers.filter(m => m.departmentId === d.id)),
    programs: visiblePrograms.filter(p => p.departmentId === d.id).sort((a, b) => a.sortOrder - b.sortOrder),
  })
  const ordered = [...departments].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, 'id'))
  const dph = ordered.find(d => d.kind === 'dph')
  return {
    dph: dph ? decorate(dph) : null,
    bidang: ordered.filter(d => d.kind === 'bidang').map(decorate),
  }
}

// Mengelompokkan pengurus per bidang (versi sederhana; lihat buildProfile untuk halaman Profil).
export function groupMembers(departments, members) {
  const byDept = new Map(departments.map(d => [d.id, []]))
  const core = []
  for (const m of members) {
    if (m.departmentId && byDept.has(m.departmentId)) byDept.get(m.departmentId).push(m)
    else core.push(m)
  }
  return { core, departments: departments.map(d => ({ ...d, members: byDept.get(d.id) })) }
}

// ---------- Bidang ----------
export async function selectDepartments() {
  const rows = unwrap(await client().from('departments').select('*').order('sort_order', { ascending: true }).order('name'))
  return (rows || []).map(mapDepartment)
}
export const fetchAdminDepartments = selectDepartments

export async function saveDepartment(input) {
  const sb = client()
  const name = text(input.name)
  if (!name) throw new Error('Nama bidang wajib diisi.')
  const kind = DEPARTMENT_KINDS.includes(input.kind) ? input.kind : 'bidang'

  if (text(input.slug) && slugify(input.slug) !== text(input.slug)) {
    throw new Error('Slug hanya boleh huruf kecil, angka, dan tanda hubung (mis. pendidikan-keilmuan).')
  }
  const row = {
    name,
    slug: slugify(input.slug) || slugify(name),
    kind,
    description: text(input.description),
    responsibilities: (input.responsibilities || []).map(text).filter(Boolean),
    logo_url: cleanUrl(input.logoUrl, 'URL logo bidang'),
    photo_url: cleanUrl(input.photoUrl, 'URL foto grup bidang'),
    thumbnail_url: cleanUrl(input.thumbnailUrl, 'URL thumbnail bidang'),
  }
  const sort = cleanSortOrder(input.sortOrder)

  if (input.id) {
    const old = await runDatabaseOperation(sb.from('departments').select('logo_url, photo_url, thumbnail_url').eq('id', input.id).maybeSingle(), { operation: 'select-before-update', table: 'departments' })
    if (sort !== undefined) row.sort_order = sort
    const saved = await runDatabaseOperation(sb.from('departments').update(row).eq('id', input.id).select().single(), { operation: 'update', table: 'departments' })
    if (old) await cleanupUnused([old.logo_url, old.photo_url, old.thumbnail_url], [row.logo_url, row.photo_url, row.thumbnail_url])
    return mapDepartment(saved)
  }
  row.sort_order = sort !== undefined ? sort : await nextSortOrder('departments', 'last')
  return mapDepartment(await runDatabaseOperation(sb.from('departments').insert(row).select().single(), { operation: 'insert', table: 'departments' }))
}

// Menghapus bidang ikut menghapus program kerjanya (cascade); pengurus tidak terhapus,
// department_id mereka menjadi kosong. File logo, foto grup, dan dokumentasi program ikut dibersihkan.
export async function removeDepartment(id) {
  const sb = client()
  const old = await runDatabaseOperation(sb.from('departments').select('logo_url, photo_url, thumbnail_url').eq('id', id).maybeSingle(), { operation: 'select-before-delete', table: 'departments' })
  const progs = await runDatabaseOperation(sb.from('programs').select('gallery_urls').eq('department_id', id), { operation: 'select-related-before-delete', table: 'programs' }) || []
  await runDatabaseOperation(sb.from('departments').delete().eq('id', id).select('id').single(), { operation: 'delete', table: 'departments' })
  const files = [old?.logo_url, old?.photo_url, old?.thumbnail_url, ...progs.flatMap(p => p.gallery_urls || [])]
  await cleanupUnused(files, [])
}

// ---------- Pengurus ----------
// period opsional, mis. '2026-2027'. Tanpa period: semua periode.
export async function selectMembers({ period } = {}) {
  let query = client().from('org_members').select('*')
  if (period) query = query.eq('period', period)
  const rows = unwrap(await query.order('sort_order', { ascending: true }).order('name'))
  return (rows || []).map(mapMember)
}
export const fetchAdminMembers = selectMembers

export async function saveMember(input) {
  const sb = client()
  const name = text(input.name)
  if (!name) throw new Error('Nama pengurus wajib diisi.')

  const row = {
    name,
    position: text(input.position),
    department_id: input.departmentId ? input.departmentId : null,
    period: text(input.period),
    photo_url: cleanUrl(input.photoUrl, 'URL foto'),
  }
  const sort = cleanSortOrder(input.sortOrder)

  if (input.id) {
    const old = await runDatabaseOperation(sb.from('org_members').select('photo_url').eq('id', input.id).maybeSingle(), { operation: 'select-before-update', table: 'org_members' })
    if (sort !== undefined) row.sort_order = sort
    const saved = await runDatabaseOperation(sb.from('org_members').update(row).eq('id', input.id).select().single(), { operation: 'update', table: 'org_members' })
    if (old) await cleanupUnused([old.photo_url], [row.photo_url])
    return mapMember(saved)
  }
  row.sort_order = sort !== undefined ? sort : await nextSortOrder('org_members', 'last')
  return mapMember(await runDatabaseOperation(sb.from('org_members').insert(row).select().single(), { operation: 'insert', table: 'org_members' }))
}

export async function removeMember(id) {
  const sb = client()
  const old = await runDatabaseOperation(sb.from('org_members').select('photo_url').eq('id', id).maybeSingle(), { operation: 'select-before-delete', table: 'org_members' })
  await runDatabaseOperation(sb.from('org_members').delete().eq('id', id).select('id').single(), { operation: 'delete', table: 'org_members' })
  if (old) await cleanupUnused([old.photo_url], [])
}
