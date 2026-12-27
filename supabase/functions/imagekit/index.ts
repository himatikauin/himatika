// Titik masuk Supabase Edge Function `imagekit` (runtime Deno).
// Deploy:  supabase functions deploy imagekit
// Secret:  supabase secrets set IMAGEKIT_PRIVATE_KEY=... IMAGEKIT_PUBLIC_KEY=...
// JWT diverifikasi Supabase (default); pengecekan staf dilakukan lewat RLS/RPC milik pemanggil.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { handle } from './handler.ts'

Deno.serve(req =>
  handle(req, {
    privateKey: Deno.env.get('IMAGEKIT_PRIVATE_KEY') ?? '',
    publicKey: Deno.env.get('IMAGEKIT_PUBLIC_KEY') ?? '',
    allowedOrigin: Deno.env.get('ALLOWED_ORIGIN') || '*',
    async forUser(authorization) {
      // Klien memakai token milik PEMANGGIL, sehingga RLS yang menentukan haknya.
      const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
        global: { headers: { Authorization: authorization } },
        auth: { persistSession: false },
      })
      const { data, error } = await sb.rpc('is_himatika_admin')
      if (error) throw error
      return {
        isStaff: data === true,
        async getDeleteStatus(fileId) {
          const assetResult = await sb.from('media_assets').select('url, file_path').eq('file_id', fileId).maybeSingle()
          if (assetResult.error) throw assetResult.error
          if (!assetResult.data) return 'missing'
          // Hanya file hasil upload panel admin yang boleh dihapus. Aset lain bisa tertulis langsung di kode website.
          if (!String(assetResult.data.file_path).startsWith('/uploads/')) return 'referenced'

          const checks = await Promise.all([
            sb.from('site_settings').select('*'),
            sb.from('events').select('cover_url, logo_url, gallery_urls'),
            sb.from('explores').select('thumbnail_url'),
            sb.from('ukb').select('cover_url, gallery_urls'),
            sb.from('departments').select('*'),
            sb.from('org_members').select('photo_url'),
            sb.from('programs').select('gallery_urls'),
          ])
          for (const result of checks) if (result.error) throw result.error

          const url = assetResult.data.url
          const assetKey = value => {
            try {
              const parsed = new URL(value)
              return `${parsed.origin}${parsed.pathname}`
            } catch { return String(value || '') }
          }
          const key = assetKey(url)
          const isUsed = (rows, scalarFields, arrayFields = []) => (rows || []).some(row =>
            scalarFields.some(field => assetKey(row[field]) === key) ||
            arrayFields.some(field => Array.isArray(row[field]) && row[field].some(value => assetKey(value) === key))
          )
          const inCabinet = (checks[0].data || []).some(row =>
            [...(row.cabinet_philosophy || []), ...(row.cabinet_history || [])].some(item => assetKey(item?.imageUrl) === key)
          )
          const referenced =
            inCabinet ||
            isUsed(checks[0].data, ['hero_image_url', 'cabinet_logo_url', 'logo_url', 'favicon_url', 'org_chart_url']) ||
            isUsed(checks[1].data, ['cover_url', 'logo_url'], ['gallery_urls']) ||
            isUsed(checks[2].data, ['thumbnail_url']) ||
            isUsed(checks[3].data, ['cover_url'], ['gallery_urls']) ||
            isUsed(checks[4].data, ['logo_url', 'photo_url', 'thumbnail_url']) ||
            isUsed(checks[5].data, ['photo_url']) ||
            isUsed(checks[6].data, [], ['gallery_urls'])
          return referenced ? 'referenced' : 'unused'
        },
        async deleteAssetRow(fileId) {
          const r = await sb.from('media_assets').delete().eq('file_id', fileId)
          if (r.error) throw r.error
        },
      }
    },
  })
)
