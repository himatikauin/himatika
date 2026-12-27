// Membuat indeks pemakaian URL media dari snapshot tabel konten.
const SOURCES = [
  { key: 'settings', label: 'Pengaturan situs', scalar: ['hero_image_url', 'cabinet_logo_url', 'logo_url', 'favicon_url', 'org_chart_url'], objects: ['cabinet_philosophy', 'cabinet_history'] },
  { key: 'events', label: 'Acara', scalar: ['cover_url', 'logo_url'], arrays: ['gallery_urls'] },
  { key: 'explores', label: 'Eksplorasi', scalar: ['thumbnail_url'] },
  { key: 'ukb', label: 'UKB', scalar: ['cover_url'], arrays: ['gallery_urls'] },
  { key: 'departments', label: 'Bidang', scalar: ['logo_url', 'photo_url', 'thumbnail_url'] },
  { key: 'members', label: 'Pengurus', scalar: ['photo_url'] },
  { key: 'programs', label: 'Program kerja', arrays: ['gallery_urls'] },
]

const assetKey = value => {
  try {
    const parsed = new URL(value)
    return `${parsed.origin}${parsed.pathname}`
  } catch { return String(value || '') }
}

export function collectMediaReferences(urls, snapshots) {
  const usage = new Map([...new Set(urls.filter(Boolean))].map(url => [assetKey(url), { url, references: [] }]))
  for (const source of SOURCES) {
    for (const row of snapshots[source.key] || []) {
      for (const [key, item] of usage) {
        const scalarMatch = (source.scalar || []).some(field => assetKey(row[field]) === key)
        const arrayMatch = (source.arrays || []).some(field => Array.isArray(row[field]) && row[field].some(value => assetKey(value) === key))
        const objectMatch = (source.objects || []).some(field => Array.isArray(row[field]) && row[field].some(value => assetKey(value?.imageUrl) === key))
        if ((scalarMatch || arrayMatch || objectMatch) && !item.references.includes(source.label)) item.references.push(source.label)
      }
    }
  }
  return Object.fromEntries([...usage.values()].map(item => [item.url, item.references]))
}

export function getUnusedMediaUrls(urls, references) {
  return urls.filter(url => (references[url] || []).length === 0)
}

export const MEDIA_REFERENCE_QUERIES = [
  ['settings', 'site_settings', '*'],
  ['events', 'events', 'cover_url, logo_url, gallery_urls'],
  ['explores', 'explores', 'thumbnail_url'],
  ['ukb', 'ukb', 'cover_url, gallery_urls'],
  ['departments', 'departments', 'logo_url, photo_url, thumbnail_url'],
  ['members', 'org_members', 'photo_url'],
  ['programs', 'programs', 'gallery_urls'],
]
