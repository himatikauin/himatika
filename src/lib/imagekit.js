// Satu-satunya tempat endpoint ImageKit untuk gambar yang DITAMPILKAN di situs publik.
// Endpoint bukan rahasia (muncul di setiap URL gambar). Private key tidak pernah ada di sini:
// kunci itu hanya hidup di secret Edge Function Supabase (lihat supabase/README.md).
//
// Bisa diganti tanpa mengubah kode lewat VITE_IMAGEKIT_URL_ENDPOINT di .env.
const DEFAULT_ENDPOINT = 'https://ik.imagekit.io/sp33ajhm6'

export const IMAGEKIT_URL_ENDPOINT = String(import.meta.env?.VITE_IMAGEKIT_URL_ENDPOINT || DEFAULT_ENDPOINT).replace(/\/+$/, '')

// imageKitUrl('/assets/brand/logo_himatika_plain.webp', 'tr=w-100') -> https://ik.imagekit.io/<id>/assets/brand/logo_himatika_plain.webp?tr=w-100
export function imageKitUrl(path, query = '') {
  const clean = '/' + String(path || '').replace(/^\/+/, '')
  const q = String(query || '').replace(/^\?/, '')
  return `${IMAGEKIT_URL_ENDPOINT}${clean}${q ? `?${q}` : ''}`
}
