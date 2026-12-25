import { useCallback, useEffect, useState } from 'react'
import { listMediaAssets, saveUploadedMedia, uploadImage, UPLOAD_FOLDERS } from '../lib/api/shared'
import { appendMediaUrl, filterMediaAssets, mediaAssetName, parseMediaUrls, removeMediaUrl } from './mediaPickerUtils'

const CONTROL = 'border-2 border-[#4A070A] bg-white px-3 py-2 text-[#4A070A]'
const ACTION = 'border-2 border-[#4A070A] bg-[#8C0F15] px-3 py-2 font-bold text-white disabled:opacity-50'

export function MediaPickerDialog({ open, initialFolder = '', onClose, onSelect }) {
  const [folder, setFolder] = useState(initialFolder)
  const [uploadFolder, setUploadFolder] = useState(initialFolder || 'site')
  const [assets, setAssets] = useState([])
  const [query, setQuery] = useState('')
  const [file, setFile] = useState(null)
  const [pendingAsset, setPendingAsset] = useState(null)
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try { setAssets(await listMediaAssets(folder)) }
    catch (cause) { setAssets([]); setError(cause.message || 'Daftar media tidak dapat dimuat.') }
    finally { setLoaded(true); setLoading(false) }
  }, [folder])

  useEffect(() => {
    if (open) refresh()
  }, [open, refresh])

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = event => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const visibleAssets = filterMediaAssets(assets, query)
  async function upload(event) {
    event.preventDefault()
    if (!file || !uploadFolder) return
    setUploading(true)
    setError('')
    setNotice('')
    try {
      await uploadImage(file, uploadFolder)
      setFile(null)
      setPendingAsset(null)
      setFolder(uploadFolder)
      setQuery('')
      setNotice('Upload berhasil. Pilih gambar baru dari daftar di bawah.')
      await listMediaAssets(uploadFolder).then(setAssets)
    } catch (cause) {
      setError(cause.message || 'Upload gagal.')
      setPendingAsset(cause.uploadedAsset || null)
    } finally {
      setUploading(false)
    }
  }

  async function retryMetadata() {
    if (!pendingAsset) return
    setUploading(true)
    setError('')
    try {
      await saveUploadedMedia(pendingAsset)
      setFolder(pendingAsset.folder)
      setQuery('')
      setPendingAsset(null)
      setNotice('Metadata berhasil dicatat. Pilih gambar baru dari daftar di bawah.')
      await listMediaAssets(pendingAsset.folder).then(setAssets)
    } catch (cause) {
      setError(cause.message || 'Pencatatan metadata belum berhasil.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="media-picker-title">
      <section className="max-h-[92vh] w-full max-w-5xl overflow-y-auto border-2 border-[#4A070A] bg-[#F9F5EE] p-4 shadow-[6px_6px_0_#4A070A] sm:p-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="media-picker-title" className="text-2xl font-bold">Pilih gambar</h2>
            <p className="mt-1">Pilih file dari ImageKit atau unggah file baru.</p>
          </div>
          <button type="button" className={CONTROL} onClick={onClose}>Tutup</button>
        </header>

        <form onSubmit={upload} className="my-5 grid gap-3 border-2 border-[#4A070A] bg-white p-4 md:grid-cols-[1fr_2fr_auto] md:items-end">
          <label className="grid gap-1">Folder upload
            <select className={CONTROL} value={uploadFolder} onChange={event => setUploadFolder(event.target.value)}>
              {UPLOAD_FOLDERS.map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="grid gap-1">File gambar
            <input className={CONTROL} type="file" accept="image/png,image/jpeg,image/webp" onChange={event => setFile(event.target.files?.[0] || null)} />
          </label>
          <button type="submit" disabled={!file || uploading} className={ACTION}>{uploading ? 'Mengunggah…' : 'Unggah gambar'}</button>
        </form>

        {error && <div role="alert" className="my-3 border-2 border-red-900 bg-white p-3 text-red-900"><p>{error}</p>{pendingAsset && <button type="button" disabled={uploading} className={`${CONTROL} mt-2`} onClick={retryMetadata}>Coba catat metadata lagi</button>}</div>}
        {notice && <p role="status" className="my-3 border-2 border-green-900 bg-white p-3 text-green-900">{notice}</p>}

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1">Filter folder
            <select className={CONTROL} value={folder} onChange={event => setFolder(event.target.value)}>
              <option value="">Semua folder</option>
              {UPLOAD_FOLDERS.map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="grid gap-1">Cari nama, path, atau URL
            <input className={CONTROL} type="search" value={query} onChange={event => setQuery(event.target.value)} />
          </label>
        </div>

        {(loading || !loaded) && <p role="status" className="py-8 text-center">Memuat media…</p>}
        {!loading && loaded && !error && visibleAssets.length === 0 && <p className="my-5 border-2 border-dashed border-[#4A070A] bg-white p-8 text-center">{assets.length ? 'Tidak ada media yang cocok dengan pencarian.' : 'Belum ada media. Unggah gambar untuk menambahkannya.'}</p>}
        {!loading && loaded && !error && visibleAssets.length > 0 && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleAssets.map(asset => (
              <article key={asset.id || asset.file_id} className="grid content-start gap-2 border-2 border-[#4A070A] bg-white p-2">
                <img src={`${asset.url}${asset.url.includes('?') ? '&' : '?'}tr=w-400`} alt="" loading="lazy" className="aspect-video w-full border border-[#4A070A] object-contain" />
                <strong className="break-all">{mediaAssetName(asset)}</strong>
                <span className="text-sm">{asset.folder || 'tanpa folder'}</span>
                <button type="button" className={ACTION} onClick={() => onSelect(asset)}>Pilih gambar ini</button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export function MediaField({ label, value = '', onChange, folder = 'site' }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="grid gap-2">
      {label && <span>{label}</span>}
      <input aria-label={label || 'URL gambar'} type="url" value={value} onChange={event => onChange(event.target.value)} placeholder="URL gambar (opsional)" className={CONTROL} />
      {value ? <img src={value} alt={`Preview ${label}`} loading="lazy" className="aspect-video max-h-48 w-full border-2 border-[#4A070A] bg-white object-contain" /> : <p className="border-2 border-dashed border-[#4A070A] bg-white p-4">Belum ada gambar. Pilih media untuk melihat preview.</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={CONTROL} onClick={() => setOpen(true)}>Pilih dari Media Library</button>
        {value && <button type="button" className={CONTROL} onClick={() => onChange('')}>Hapus referensi gambar</button>}
      </div>
      <MediaPickerDialog open={open} initialFolder={folder} onClose={() => setOpen(false)} onSelect={asset => { onChange(asset.url); setOpen(false) }} />
    </div>
  )
}

export function MediaListField({ label, value = '', onChange, folder = 'events' }) {
  const [open, setOpen] = useState(false)
  const urls = parseMediaUrls(value)
  return (
    <div className="grid gap-2">
      {label && <span>{label}</span>}
      <textarea aria-label={label || 'URL galeri'} rows={3} value={value} onChange={event => onChange(event.target.value)} placeholder="Satu URL per baris (opsional)" className={CONTROL} />
      <button type="button" className={`${CONTROL} justify-self-start`} onClick={() => setOpen(true)}>Tambah dari Media Library</button>
      {urls.length > 0 && <div className="grid gap-2 sm:grid-cols-2">{urls.map(url => <figure key={url} className="grid gap-1 border border-[#4A070A] bg-white p-2"><img src={url} alt="Preview media terpilih" loading="lazy" className="aspect-video w-full object-contain" /><figcaption className="break-all text-sm">{mediaAssetName({ url })}</figcaption><button type="button" className={CONTROL} onClick={() => onChange(removeMediaUrl(value, url))}>Hapus dari daftar</button></figure>)}</div>}
      {!urls.length && <p className="border-2 border-dashed border-[#4A070A] bg-white p-3">Belum ada gambar. Galeri ini opsional.</p>}
      <MediaPickerDialog open={open} initialFolder={folder} onClose={() => setOpen(false)} onSelect={asset => { onChange(appendMediaUrl(value, asset.url)); setOpen(false) }} />
    </div>
  )
}
