const platformOf = url => ['instagram', 'youtube', 'tiktok'].find(name => url.toLowerCase().includes(name)) || 'website'

export default function LinksEditor({ links, onChange }) {
  const set = (index, patch) => onChange(links.map((link, i) => i === index ? { ...link, ...patch } : link))
  const move = (index, step) => {
    const next = [...links]
    ;[next[index], next[index + step]] = [next[index + step], next[index]]
    onChange(next)
  }
  return <fieldset className="admin-links md:col-span-2">
    <legend>Daftar link (halaman Kontak)</legend>
    {links.map((link, i) => <div key={i} className="admin-link-row">
      <input aria-label="Nama link" placeholder="Nama, misalnya Pendaftaran" value={link.label || ''} onChange={e => set(i, { label: e.target.value })} />
      <input aria-label="Alamat link" type="url" placeholder="https://…" value={link.url || ''} onChange={e => set(i, { url: e.target.value, platform: platformOf(e.target.value) })} />
      <button type="button" aria-label="Naikkan" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
      <button type="button" aria-label="Turunkan" disabled={i === links.length - 1} onClick={() => move(i, 1)}>↓</button>
      <button type="button" className="btn-discard" onClick={() => onChange(links.filter((_, x) => x !== i))}>Hapus</button>
    </div>)}
    <button type="button" onClick={() => onChange([...links, { label: '', url: '', platform: 'website' }])}>+ Tambah link</button>
  </fieldset>
}
