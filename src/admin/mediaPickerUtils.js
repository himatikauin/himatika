export function filterMediaAssets(assets, query) {
  const needle = String(query || '').trim().toLowerCase()
  if (!needle) return assets
  return assets.filter(asset => [asset.file_path, asset.folder, asset.url, asset.file_id]
    .some(value => String(value || '').toLowerCase().includes(needle)))
}

export function parseMediaUrls(value) {
  return [...new Set(String(value || '').split('\n').map(url => url.trim()).filter(Boolean))]
}

export function appendMediaUrl(value, url) {
  const urls = parseMediaUrls(value)
  if (url && !urls.includes(url)) urls.push(url)
  return urls.join('\n')
}

export function removeMediaUrl(value, url) {
  return parseMediaUrls(value).filter(item => item !== url).join('\n')
}

export function mediaAssetName(asset) {
  if (asset.file_path) return asset.file_path
  try { return new URL(asset.url).pathname.split('/').filter(Boolean).at(-1) || asset.file_id } catch { return asset.file_id }
}
