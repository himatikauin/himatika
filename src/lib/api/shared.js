import { supabase, isSupabaseConfigured } from '../supabase'
import { collectMediaReferences, getUnusedMediaUrls, MEDIA_REFERENCE_QUERIES } from './mediaReferences'
import { persistUploadedMedia } from './mediaPersistence'
import { reportOperationError, runDatabaseOperation } from './errors'
import { describeFunctionError } from './functionErrors'

export const UPLOAD_FOLDERS = ['events', 'explores', 'site', 'ukb', 'departments', 'members', 'programs']

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const IMAGE_TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }

export function client() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di file .env.')
  }
  return supabase
}

export function unwrap(result, context) {
  if (!result?.error) return result?.data
  throw reportOperationError(result.error, context || { operation: 'query', table: 'unknown' })
}

export { runDatabaseOperation }

// Pelanggaran RLS (user tidak punya hak) muncul sebagai kode 42501 atau, pada update, 0 baris (PGRST116).
export function isPermissionError(error) {
  return Boolean(error) && (error.code === '42501' || error.code === 'PGRST116')
}

export const text = value => (value === null || value === undefined ? '' : String(value).trim())

// Hanya menerima http(s). Mencegah URL berbahaya seperti javascript: tersimpan di database.
export function cleanUrl(value, label, { required = false, httpsOnly = false } = {}) {
  const v = text(value)
  if (!v) {
    if (required) throw new Error(`${label} wajib diisi.`)
    return ''
  }
  let parsed
  try {
    parsed = new URL(v)
  } catch {
    throw new Error(`${label} bukan URL yang valid.`)
  }
  const allowed = httpsOnly ? ['https:'] : ['http:', 'https:']
  if (!allowed.includes(parsed.protocol)) {
    throw new Error(`${label} harus diawali ${httpsOnly ? 'https://' : 'http:// atau https://'}.`)
  }
  return v
}

export function cleanUrlList(values, label) {
  return (values || []).map(v => cleanUrl(v, label)).filter(Boolean)
}

export function cleanDate(value, label) {
  const v = text(value)
  if (!v) return null
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) {
    throw new Error(`${label} harus berformat YYYY-MM-DD.`)
  }
  return v
}

export function cleanChoice(value, allowed, label) {
  if (!allowed.includes(value)) throw new Error(`${label} tidak valid.`)
  return value
}

export function cleanSortOrder(value) {
  if (value === undefined || value === null || value === '') return undefined
  const n = Number.parseInt(value, 10)
  return Number.isNaN(n) ? 0 : n
}

// Urutan ascending: 'first' = nilai terkecil - 1 (tampil paling awal), 'last' = nilai terbesar + 1.
export async function nextSortOrder(table, position) {
  const rows = unwrap(
    await client().from(table).select('sort_order').order('sort_order', { ascending: position === 'first' }).limit(1)
  )
  if (!rows || !rows.length) return 1
  return position === 'first' ? rows[0].sort_order - 1 : rows[0].sort_order + 1
}

// ---------- Media (ImageKit) ----------
// Alur upload: browser minta izin berumur pendek ke Edge Function `imagekit` (private key ImageKit
// hanya ada di sana) -> browser mengunggah langsung ke ImageKit -> URL + fileId dicatat di tabel
// media_assets agar file lama bisa dihapus saat gambar diganti. Hanya file yang tercatat yang pernah dihapus;
// aset lama/eksternal tidak tersentuh.

const IMAGE_FUNCTION = 'imagekit'
const UPLOAD_ROOT = '/uploads'

async function callImageFunction(body) {
  let data
  let error
  try { ({ data, error } = await client().functions.invoke(IMAGE_FUNCTION, { body })) }
  catch (cause) { error = cause }
  if (error) {
    const failure = await describeFunctionError(error)
    console.warn('Supabase Edge Function request failed', {
      operation: `imagekit-${body?.action || 'unknown'}`,
      status: failure.status,
      code: failure.code,
      message: failure.message,
    })
    const surfaced = new Error(failure.message)
    surfaced.code = failure.code
    surfaced.status = failure.status
    throw surfaced
  }
  return data
}

// Menghapus file ImageKit yang tercatat untuk URL-URL ini. URL yang tidak tercatat (aset lama, eksternal) diabaikan.
export async function removeMediaFiles(urls) {
  const list = [...new Set((urls || []).filter(u => typeof u === 'string' && u))]
  if (!list.length) return
  // Replacement and content deletion also pass here. Protect files shared by
  // another record, and fail closed if the reference scan cannot complete.
  const references = await getMediaAssetReferences(list)
  const stillUsed = list.filter(url => (references[url] || []).length > 0)
  if (stillUsed.length) {
    console.info(`Media dipertahankan karena masih digunakan konten (${stillUsed.length} file).`)
  }
  const unused = getUnusedMediaUrls(list, references)
  if (!unused.length) return
  const rows = unwrap(await client().from('media_assets').select('file_id, url').in('url', unused)) || []
  for (const row of rows) await callImageFunction({ action: 'delete', fileId: row.file_id })
}

// Catat semua gambar yang sudah ada di ImageKit ke tabel media_assets. Mengembalikan jumlah yang ditambahkan.
export async function syncImageKit() {
  const known = new Set((await listMediaAssets()).flatMap(a => [a.file_id, a.url]))
  let added = 0
  for (let skip = 0; ; skip += 100) {
    const { files, hasMore } = await callImageFunction({ action: 'list', skip })
    const rows = files
      .filter(f => !known.has(f.fileId) && !known.has(f.url))
      .map(f => {
        const parts = f.filePath.split('/').slice(0, -1)
        const folder = parts.find(p => UPLOAD_FOLDERS.includes(p)) || (parts.includes('brand') ? 'site' : '')
        return { file_id: f.fileId, url: f.url, file_path: f.filePath, folder }
      })
    if (rows.length) {
      unwrap(await client().from('media_assets').upsert(rows, { onConflict: 'file_id', ignoreDuplicates: true }), { operation: 'insert', table: 'media_assets' })
      added += rows.length
    }
    if (!hasMore) return added
  }
}

export async function listMediaAssets(folder = '') {
  let query = client().from('media_assets').select('id, file_id, url, file_path, folder, created_at').order('created_at', { ascending: false })
  if (folder) query = query.eq('folder', folder)
  return unwrap(await query) || []
}

// Gagal membaca satu tabel berarti pemakaian belum dapat dipastikan; pemanggil harus menahan delete.
export async function getMediaAssetReferences(urls) {
  const list = [...new Set((urls || []).filter(url => typeof url === 'string' && url))]
  if (!list.length) return {}
  const results = await Promise.all(MEDIA_REFERENCE_QUERIES.map(([, table, columns]) =>
    client().from(table).select(columns)
  ))
  const snapshots = {}
  for (let index = 0; index < results.length; index += 1) {
    const [key] = MEDIA_REFERENCE_QUERIES[index]
    snapshots[key] = unwrap(results[index]) || []
  }
  return collectMediaReferences(list, snapshots)
}

export async function removeMediaAsset(fileId) {
  if (!fileId) throw new Error('File media tidak valid.')
  await callImageFunction({ action: 'delete', fileId })
}

export async function saveUploadedMedia(asset) {
  if (!asset?.fileId || !asset?.url || !UPLOAD_FOLDERS.includes(asset.folder)) {
    throw new Error('Metadata file ImageKit tidak lengkap atau folder tidak valid.')
  }
  await persistUploadedMedia(client(), asset)
}

// Bersih-bersih file lama; kegagalan tidak boleh menggagalkan penyimpanan data.
export async function cleanupUnused(oldUrls, newUrls) {
  const keep = new Set((newUrls || []).filter(Boolean))
  const unused = (oldUrls || []).filter(u => u && !keep.has(u))
  try {
    await removeMediaFiles(unused)
  } catch (error) {
    console.warn('Gagal membersihkan file lama di ImageKit:', error)
  }
}

// Perkecil gambar di browser sebelum dikirim: sisi terpanjang maks. 1920px, format WebP.
// Jika browser tidak mendukung atau hasilnya tidak lebih kecil, file asli yang dipakai.
async function compressImage(file, maxSide = 1920) {
  if (typeof createImageBitmap !== 'function' || typeof document === 'undefined') return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.82))
    return blob && blob.type === 'image/webp' && blob.size < file.size ? blob : file
  } catch {
    return file
  }
}

// Upload satu gambar. folder: lihat UPLOAD_FOLDERS. Mengembalikan { url, path, fileId }.
export async function uploadImage(file, folder) {
  if (!UPLOAD_FOLDERS.includes(folder)) throw new Error('Folder upload tidak valid.')
  if (!file || typeof file !== 'object') throw new Error('File gambar tidak ditemukan.')
  if (!IMAGE_TYPES[file.type]) throw new Error('Format gambar harus PNG, JPG, atau WebP.')
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Ukuran gambar maksimal 5 MB.')

  const sb = client()
  const auth = await callImageFunction({ action: 'sign' })
  if (!auth?.token || !auth?.signature || !auth?.publicKey || !auth?.uploadUrl) {
    throw new Error('Izin unggah dari server tidak lengkap.')
  }

  const image = await compressImage(file)
  const ext = IMAGE_TYPES[image.type]

  const form = new FormData()
  form.append('file', image)
  form.append('fileName', `${crypto.randomUUID()}.${ext}`)
  form.append('folder', `${UPLOAD_ROOT}/${folder}`)
  form.append('useUniqueFileName', 'true')
  form.append('publicKey', auth.publicKey)
  form.append('signature', auth.signature)
  form.append('expire', String(auth.expire))
  form.append('token', auth.token)

  let res
  try {
    res = await fetch(auth.uploadUrl, { method: 'POST', body: form })
  } catch {
    throw new Error('Tidak dapat menghubungi ImageKit. Periksa koneksi internet Anda.')
  }
  const payload = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(payload.message || `Unggah ke ImageKit gagal (status ${res.status}).`)
  if (!payload.fileId || !payload.url) throw new Error('Respons ImageKit tidak lengkap.')

  const uploadedAsset = { fileId: payload.fileId, url: payload.url, path: payload.filePath || '', folder }
  try { await persistUploadedMedia(sb, uploadedAsset) }
  catch (error) {
    error.uploadedAsset = uploadedAsset
    throw error
  }
  return { url: payload.url, path: payload.filePath || '', fileId: payload.fileId }
}
