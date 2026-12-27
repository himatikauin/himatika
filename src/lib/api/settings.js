import { fallbackSettings } from '../../data/fallback'
import { client, unwrap, runDatabaseOperation, text, cleanUrl, cleanDate, cleanupUnused } from './shared'
import { mapStats, normalizeStats } from './stats'

export const SOCIAL_PLATFORMS = ['instagram', 'youtube', 'tiktok', 'whatsapp', 'twitter', 'facebook', 'linkedin', 'medium', 'website']

export function mapSettings(row) {
  return {
    orgName: row.org_name || '',
    foundedDate: row.founded_date || null,
    historyText: row.history_text || '',
    departmentProfile: row.department_profile || '',
    logoUrl: row.logo_url || '',
    faviconUrl: row.favicon_url || '',
    orgChartUrl: row.org_chart_url || '',
    highlightText: row.highlight_text || '',
    highlightUrl: row.highlight_url || '',
    cabinetName: row.cabinet_name || '',
    cabinetPeriod: row.cabinet_period || '',
    cabinetMotto: row.cabinet_motto || '',
    cabinetDescription: row.cabinet_description || '',
    cabinetLogoUrl: row.cabinet_logo_url || '',
    heroHeadline: row.hero_headline || '',
    heroSubheadline: row.hero_subheadline || '',
    heroDescription: row.hero_description || '',
    heroCtaLabel: row.hero_cta_label || '',
    heroImageUrl: row.hero_image_url || '',
    profileImageUrl: row.profile_image_url || '',
    aboutText: row.about_text || '',
    vision: row.vision || '',
    missions: row.missions || [],
    contactIntro: row.contact_intro || '',
    contactAddress: row.contact_address || '',
    contactWhatsapp: row.contact_whatsapp || '',
    contactEmail: row.contact_email || '',
    mapsEmbedUrl: row.maps_embed_url || '',
    socials: Array.isArray(row.socials) ? row.socials : [],
    stats: mapStats(row.stats),
    // undefined berarti migration 011 belum dijalankan
    cabinetPhilosophy: row.cabinet_philosophy,
    cabinetHistory: row.cabinet_history,
    updatedAt: row.updated_at,
  }
}

const IMAGE_FIELDS = ['profile_image_url', 'hero_image_url', 'cabinet_logo_url', 'logo_url', 'favicon_url', 'org_chart_url']

export async function selectSettings() {
  const row = unwrap(await client().from('site_settings').select('*').eq('id', 1).maybeSingle())
  return row ? mapSettings(row) : null
}

export const fetchAdminSettings = async () => (await selectSettings()) || fallbackSettings

// Hanya role 'admin' yang diizinkan oleh RLS. Editor akan menerima pesan yang jelas.
export async function saveSettings(input) {
  const sb = client()

  const socials = (input.socials || [])
    .map(item => ({
      platform: text(item.platform).toLowerCase(),
      label: text(item.label),
      url: text(item.url),
    }))
    .filter(item => item.platform || item.label || item.url)
    .map(item => {
      if (!item.url) throw new Error('Setiap tautan media sosial harus memiliki URL.')
      return {
        platform: item.platform || 'website',
        label: item.label || item.platform || 'Website',
        url: cleanUrl(item.url, `URL ${item.label || item.platform || 'media sosial'}`),
      }
    })

  const row = {
    id: 1,
    org_name: text(input.orgName),
    founded_date: cleanDate(input.foundedDate, 'Tanggal berdiri'),
    history_text: text(input.historyText),
    department_profile: text(input.departmentProfile),
    logo_url: cleanUrl(input.logoUrl, 'URL logo'),
    favicon_url: cleanUrl(input.faviconUrl, 'URL favicon'),
    org_chart_url: cleanUrl(input.orgChartUrl, 'URL bagan struktur'),
    highlight_text: text(input.highlightText),
    highlight_url: cleanUrl(input.highlightUrl, 'URL banner info'),
    cabinet_name: text(input.cabinetName),
    cabinet_period: text(input.cabinetPeriod),
    cabinet_motto: text(input.cabinetMotto),
    cabinet_description: text(input.cabinetDescription),
    cabinet_logo_url: cleanUrl(input.cabinetLogoUrl, 'URL logo kabinet'),
    hero_headline: text(input.heroHeadline),
    hero_subheadline: text(input.heroSubheadline),
    hero_description: text(input.heroDescription),
    hero_cta_label: text(input.heroCtaLabel),
    hero_image_url: cleanUrl(input.heroImageUrl, 'URL gambar hero'),
    profile_image_url: cleanUrl(input.profileImageUrl, 'URL foto Tentang Kami'),
    about_text: text(input.aboutText),
    vision: text(input.vision),
    missions: (input.missions || []).map(text).filter(Boolean),
    contact_intro: text(input.contactIntro),
    contact_address: text(input.contactAddress),
    contact_whatsapp: text(input.contactWhatsapp),
    contact_email: text(input.contactEmail),
    maps_embed_url: cleanUrl(input.mapsEmbedUrl, 'URL peta (embed)', { httpsOnly: true }),
    socials,
    stats: normalizeStats(input.stats),
  }
  const items = list => list
    .map(item => ({ title: text(item.title), imageUrl: cleanUrl(item.imageUrl, 'URL gambar kabinet'), text: text(item.text) }))
    .filter(item => item.title || item.imageUrl || item.text)
  if (input.cabinetPhilosophy) row.cabinet_philosophy = items(input.cabinetPhilosophy)
  if (input.cabinetHistory) row.cabinet_history = items(input.cabinetHistory)
  if (!row.org_name) throw new Error('Nama organisasi wajib diisi.')

  const old = await runDatabaseOperation(sb.from('site_settings').select(IMAGE_FIELDS.join(', ')).eq('id', 1).maybeSingle(), { operation: 'select-before-update', table: 'site_settings' })

  const result = await runDatabaseOperation(sb.from('site_settings').upsert(row).select().single(), { operation: 'upsert', table: 'site_settings' })

  if (old) await cleanupUnused(IMAGE_FIELDS.map(f => old[f]), IMAGE_FIELDS.map(f => row[f]))
  return mapSettings(result)
}
