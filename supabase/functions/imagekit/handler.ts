// Logika murni Edge Function `imagekit` (tanpa impor khusus Deno agar bisa diuji dengan Node).
//
// Dua aksi, keduanya hanya untuk staf HIMATIKA (admin/editor) yang sedang login:
//   { action: "sign" }                  -> parameter upload berumur pendek { token, expire, signature, publicKey, uploadUrl }
//   { action: "delete", fileId: "..." } -> hapus file di ImageKit (hanya file yang tercatat di media_assets)
//
// PRIVATE KEY ImageKit hanya ada di secret fungsi ini dan tidak pernah dikirim ke browser.

export interface StaffContext {
  isStaff: boolean
  getDeleteStatus(fileId: string): Promise<'missing' | 'referenced' | 'unused'>
  deleteAssetRow(fileId: string): Promise<void>
}

export interface Deps {
  privateKey: string
  publicKey: string
  /** Umur izin upload dalam detik (default 300). */
  ttlSeconds?: number
  /** Asal yang diizinkan untuk CORS (default "*"; keamanan tetap dari JWT + pengecekan staf). */
  allowedOrigin?: string
  forUser(authorization: string): Promise<StaffContext>
  fetchFn?: typeof fetch
  now?: () => number
  uuid?: () => string
}

export const UPLOAD_URL = 'https://upload.imagekit.io/api/v1/files/upload'
const API_BASE = 'https://api.imagekit.io/v1'
const FILE_ID = /^[A-Za-z0-9_-]{8,64}$/

function cors(origin: string): Record<string, string> {
  return {
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
    ...(origin ? { 'Access-Control-Allow-Origin': origin } : {}),
  }
}

function json(body: unknown, status: number, origin: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors(origin) },
  })
}

// HMAC-SHA1 (hex huruf kecil) dari token + expire, sesuai spesifikasi upload ImageKit.
export async function sign(privateKey: string, token: string, expire: number): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(privateKey), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(token + expire))
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('')
}

export async function handle(req: Request, deps: Deps): Promise<Response> {
  const requestOrigin = req.headers.get('Origin') || ''
  const configuredOrigins = (deps.allowedOrigin || '*').split(',').map(value => value.trim().replace(/\/+$/, '')).filter(Boolean)
  const allowedOrigin = configuredOrigins.includes('*')
    ? '*'
    : configuredOrigins.some(value => value === requestOrigin)
      ? requestOrigin
      : ''
  const origin = allowedOrigin
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) })
  if (req.method !== 'POST') return json({ error: 'Metode tidak didukung.' }, 405, origin)

  if (!deps.privateKey || !deps.publicKey) {
    return json({ error: 'Fungsi belum dikonfigurasi (secret ImageKit kosong).' }, 500, origin)
  }

  const authorization = req.headers.get('Authorization') || ''
  if (!authorization) return json({ error: 'Belum login.' }, 401, origin)

  let body: { action?: string; fileId?: string; skip?: number }
  try {
    body = await req.json()
  } catch {
    return json({ error: 'Isi permintaan bukan JSON yang valid.' }, 400, origin)
  }

  let ctx: StaffContext
  try {
    ctx = await deps.forUser(authorization)
  } catch {
    return json({ error: 'Sesi tidak valid.' }, 401, origin)
  }
  if (!ctx.isStaff) return json({ error: 'Hanya staf HIMATIKA yang boleh mengunggah.' }, 403, origin)

  if (body.action === 'sign') {
    const now = (deps.now ?? Date.now)()
    const expire = Math.floor(now / 1000) + (deps.ttlSeconds ?? 300)
    const token = (deps.uuid ?? (() => crypto.randomUUID()))()
    const signature = await sign(deps.privateKey, token, expire)
    return json({ token, expire, signature, publicKey: deps.publicKey, uploadUrl: UPLOAD_URL }, 200, origin)
  }

  if (body.action === 'delete') {
    const fileId = String(body.fileId || '')
    if (!FILE_ID.test(fileId)) return json({ error: 'fileId tidak valid.' }, 400, origin)
    // Gagal memeriksa referensi harus berhenti sebelum menyentuh ImageKit.
    let deleteStatus: 'missing' | 'referenced' | 'unused'
    try {
      deleteStatus = await ctx.getDeleteStatus(fileId)
    } catch {
      return json({ error: 'Pemakaian file tidak dapat diverifikasi. File tidak dihapus.' }, 503, origin)
    }
    if (deleteStatus === 'missing') return json({ error: 'File tidak terdaftar.' }, 404, origin)
    if (deleteStatus === 'referenced') return json({ error: 'File masih digunakan oleh konten website.' }, 409, origin)

    const f = deps.fetchFn ?? fetch
    const res = await f(`${API_BASE}/files/${fileId}`, {
      method: 'DELETE',
      headers: { Authorization: 'Basic ' + btoa(deps.privateKey + ':') },
    })
    // 404 = sudah tidak ada di ImageKit; catatan tetap dibersihkan.
    if (res.status === 204 || res.status === 200 || res.status === 404) {
      await ctx.deleteAssetRow(fileId)
      return json({ deleted: true }, 200, origin)
    }
    return json({ error: `ImageKit menolak penghapusan (status ${res.status}).` }, 502, origin)
  }

  if (body.action === 'list') {
    const skip = Math.max(0, Math.floor(Number(body.skip) || 0))
    const f = deps.fetchFn ?? fetch
    const res = await f(`${API_BASE}/files?type=file&fileType=image&limit=100&skip=${skip}`, {
      headers: { Authorization: 'Basic ' + btoa(deps.privateKey + ':') },
    })
    if (!res.ok) return json({ error: `ImageKit menolak permintaan daftar (status ${res.status}).` }, 502, origin)
    const rows = await res.json() as { fileId: string; url: string; filePath: string }[]
    return json({ files: rows.map(({ fileId, url, filePath }) => ({ fileId, url, filePath })), hasMore: rows.length === 100 }, 200, origin)
  }

  return json({ error: 'Aksi tidak dikenal.' }, 400, origin)
}
