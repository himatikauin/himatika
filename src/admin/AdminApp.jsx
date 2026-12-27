import CabinetItems from './CabinetItems'
import '../admin.css'
import { fallbackSettings } from '../data/fallback'
import { SidePanel, ConfirmSave } from './Panel'
import LinksEditor from './LinksEditor'
import RichTextarea from './RichTextarea'
import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { getAdminSession, getCurrentRole, onAdminAuthChange, signInAdmin, signOutAdmin } from '../lib/auth'
import { isSupabaseConfigured } from '../lib/supabase'
import { fetchDashboardStats } from '../lib/api/dashboard'
import { getMediaAssetReferences, listMediaAssets, removeMediaAsset, uploadImage, syncImageKit, UPLOAD_FOLDERS } from '../lib/api/shared'
import { MediaField, MediaListField } from './MediaPicker'
import { fetchAdminEvents, saveEvent, removeEvent } from '../lib/api/events'
import { fetchAdminExplores, saveExplore, removeExplore } from '../lib/api/explores'
import { fetchAdminUkb, saveUkb, removeUkb } from '../lib/api/ukb'
import { fetchAdminDepartments, saveDepartment, removeDepartment, fetchAdminMembers, saveMember, removeMember } from '../lib/api/organization'
import { fetchAdminPrograms, saveProgram, removeProgram } from '../lib/api/programs'
import { fetchAdminSettings, saveSettings } from '../lib/api/settings'
import { statsToLines } from '../lib/api/stats'
import { operationFailureMessage, runCrudAction } from './crudFeedback'

function Message({ error, children }) {
  return <p role={error ? 'alert' : 'status'} className={`my-4 border-2 p-3 ${error ? 'border-red-800 text-red-900' : 'border-green-800 text-green-900'}`}>{children}</p>
}

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true)
    try { await signInAdmin(email, password); navigate('/admin', { replace: true }) }
    catch (cause) { setError(cause.message || 'Tidak dapat masuk. Periksa email dan kata sandi.') }
    finally { setBusy(false) }
  }
  return <main className="admin-login mx-auto min-h-screen max-w-lg p-6 pt-20 text-[#4A070A]">
    <Link to="/" className="underline">← Kembali ke website</Link>
    <h1 className="mt-8 text-4xl font-bold">Masuk Admin</h1>
    {!isSupabaseConfigured && <Message error>Supabase belum dikonfigurasi. Isi URL dan anon key pada environment lokal sebelum masuk.</Message>}
    {error && <Message error>{error}</Message>}
    <form onSubmit={submit} className="mt-6 grid gap-4">
      <label className="grid gap-1">Email<input autoComplete="username" type="email" required value={email} onChange={e => setEmail(e.target.value)} className="border-2 border-[#4A070A] bg-white p-3" /></label>
      <label className="grid gap-1">Kata sandi<input autoComplete="current-password" type="password" required value={password} onChange={e => setPassword(e.target.value)} className="border-2 border-[#4A070A] bg-white p-3" /></label>
      <button disabled={!isSupabaseConfigured || busy} className="bg-[#8C0F15] p-3 font-bold text-white disabled:opacity-50">{busy ? 'Memeriksa…' : 'Masuk'}</button>
    </form>
  </main>
}

function Guard({ children, adminOnly = false }) {
  const location = useLocation()
  const [state, setState] = useState({ ready: false, role: null })
  useEffect(() => {
    let active = true
    async function check() {
      const session = await getAdminSession()
      const role = session ? await getCurrentRole() : null
      if (active) setState({ ready: true, role })
    }
    check()
    const unsubscribe = onAdminAuthChange(() => check())
    return () => { active = false; unsubscribe() }
  }, [])
  if (!state.ready) return <main className="p-8">Memeriksa sesi…</main>
  if (!state.role) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  if (adminOnly && state.role !== 'admin') return <main className="p-8"><Message error>Halaman pengaturan hanya dapat diakses admin.</Message><Link to="/admin">Kembali ke dashboard</Link></main>
  return children
}

function AdminLayout({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState('')
  async function logout() {
    try { await signOutAdmin(); navigate('/admin/login', { replace: true }) }
    catch (cause) { setError(cause.message) }
  }
  const navItems = [['/admin','Ringkasan'],['/admin/media','Media'],['/admin/events','Acara'],['/admin/explore','Eksplorasi'],['/admin/ukb','UKB'],['/admin/profil','Profil'],['/admin/settings','Pengaturan']]
  return <div className="admin admin-shell min-h-screen bg-[#F9F5EE] text-[#4A070A]">
    <header className="admin-header">
      <Link to="/admin" className="admin-brand"><img src="https://ik.imagekit.io/sp33ajhm6/assets/brand/logo_himatika_round.webp?updatedAt=1797805200289" alt="" width="38" height="38"/> <span>HIMATIKA <small>PANEL ADMIN</small></span></Link>
      <nav className="admin-nav" aria-label="Navigasi admin">{navItems.map(([path,label])=><Link key={path} to={path} aria-current={location.pathname===path?'page':undefined}>{label}</Link>)}</nav>
      <button className="admin-logout" onClick={logout}>Keluar</button>
    </header>
    {error && <div className="px-6"><Message error>{error}</Message></div>}
    <div className="mx-auto max-w-7xl p-5 md:p-8">{children}</div>
  </div>
}

function Dashboard() {
  const [stats, setStats] = useState(null); const [error, setError] = useState('')
  useEffect(() => { fetchDashboardStats().then(setStats).catch(cause => setError(cause.message)) }, [])
  const tiles = stats ? [['Acara aktif', stats.events.active], ['Akan datang', stats.events.upcoming], ['Eksplorasi terbit', stats.explores.published], ['UKB', stats.ukb], ['Bidang', stats.departments], ['Pengurus', stats.members], ['Program kerja', stats.programs.total]] : []
  return <><h1 className="text-4xl font-bold">Ringkasan</h1><p className="mt-2">Kelola konten website HIMATIKA.</p>{error && <Message error>{error}</Message>}{!stats && !error && <p className="mt-6">Memuat data…</p>}<section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{tiles.map(([label, value]) => <article key={label} className="border-2 border-[#4A070A] bg-white p-5"><p>{label}</p><strong className="text-4xl">{value}</strong></article>)}</section><p className="mt-8"><Link className="font-bold underline" to="/admin/media">Buka pustaka media →</Link></p></>
}

function MediaLibrary() {
  const [folder, setFolder] = useState(''); const [assets, setAssets] = useState([]); const [file, setFile] = useState(null)
  const [error, setError] = useState(''); const [notice, setNotice] = useState(''); const [busy, setBusy] = useState(false)
  const [references, setReferences] = useState(null); const [referenceError, setReferenceError] = useState('')
  const refresh = useCallback(async () => {
    setError(''); setReferenceError(''); setReferences(null)
    try {
      const rows = await listMediaAssets(folder)
      setAssets(rows)
      try { setReferences(await getMediaAssetReferences(rows.map(asset => asset.url))) }
      catch (cause) { setReferenceError(cause.message || 'Pemakaian media tidak dapat diverifikasi.') }
    } catch (cause) { setAssets([]); setError(cause.message) }
  }, [folder])
  useEffect(() => { refresh() }, [refresh])
  async function sync() {
    setBusy(true); setError(''); setNotice('')
    try { const added = await syncImageKit(); await refresh(); setNotice(`Sinkronisasi selesai: ${added} gambar ditambahkan.`) }
    catch (cause) { setError(cause.message) }
    finally { setBusy(false) }
  }
  async function upload(event) {
    event.preventDefault(); if (!file) return
    const form = event.currentTarget
    setBusy(true); setError(''); setNotice('')
    try { await uploadImage(file, folder); setFile(null); form.reset(); setNotice('Gambar berhasil diunggah dan metadata tercatat.'); await refresh() }
    catch (cause) { setError(cause.message) }
    finally { setBusy(false) }
  }
  async function remove(asset) {
    if (!references) { setError('Penghapusan ditahan karena pemakaian gambar belum dapat diverifikasi.'); return }
    const usedBy = references[asset.url] || []
    if (usedBy.length) { setError(`Gambar masih digunakan oleh: ${usedBy.join(', ')}.`); return }
    if (!window.confirm(`Hapus file ${asset.file_path || asset.url} dari ImageKit dan catatan media?`)) return
    setBusy(true); setError(''); setNotice('')
    try { await removeMediaAsset(asset.file_id); setNotice('File dan catatan medianya telah dihapus.'); await refresh() }
    catch (cause) { setError(cause.message) }
    finally { setBusy(false) }
  }
  return <><h1 className="text-4xl font-bold">Pustaka Media</h1><p className="mt-2">Unggah PNG, JPG, atau WebP maksimal 5 MB. Berkas dikirim ke ImageKit; metadata dicatat di Supabase.</p>
    {error && <Message error>{error}</Message>}{notice && <Message>{notice}</Message>}
    {referenceError && <Message error>Pemakaian media belum dapat diverifikasi. Penghapusan dinonaktifkan.</Message>}
    <button type="button" disabled={busy} onClick={sync} className="mt-4 border-2 border-[#4A070A] bg-white p-3 font-bold disabled:opacity-50">{busy ? 'Memproses…' : 'Sinkronkan ImageKit'}</button>
    <form onSubmit={upload} className="my-6 grid gap-3 border-2 border-[#4A070A] bg-white p-4 md:grid-cols-[1fr_2fr_auto] md:items-end">
      <label className="grid gap-1">Kategori<select value={folder} onChange={e => setFolder(e.target.value)} className="border-2 p-3"><option value="">Pilih kategori upload</option>{UPLOAD_FOLDERS.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
      <label className="grid gap-1">File gambar<input type="file" accept="image/png,image/jpeg,image/webp" required onChange={e => setFile(e.target.files?.[0] || null)} className="border-2 p-2" /></label>
      <button disabled={busy || !file || !folder} className="bg-[#8C0F15] p-3 font-bold text-white disabled:opacity-50">{busy ? 'Memproses…' : 'Unggah gambar'}</button>
      <p className="text-sm md:col-span-3">Aset backup migrasi tidak diunggah otomatis. Pilih file secara sadar untuk mengunggah.</p>
    </form>
    <label className="mb-5 inline-grid gap-1">Filter kategori<select value={folder} onChange={e => setFolder(e.target.value)} className="border-2 bg-white p-2"><option value="">Semua kategori</option>{UPLOAD_FOLDERS.map(item => <option key={item}>{item}</option>)}</select></label>
    {!error && assets.length === 0 && <p>Belum ada media tercatat pada kategori ini.</p>}
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{assets.map(asset => <article key={asset.id} className="border-2 border-[#4A070A] bg-white">
      <a href={asset.url} target="_blank" rel="noreferrer"><img src={`${asset.url}${asset.url.includes('?') ? '&' : '?'}tr=w-400`} alt={asset.file_path || 'Preview media'} loading="lazy" className="aspect-video w-full border-b-2 object-contain" /></a>
      <div className="grid gap-2 p-3"><strong className="break-all">{asset.file_path || asset.file_id}</strong><span>{asset.folder || 'tanpa kategori'} · {new Date(asset.created_at).toLocaleDateString('id-ID')}</span>{(references?.[asset.url] || []).length > 0 && <span>Dipakai oleh: {references[asset.url].join(', ')}</span>}<a href={asset.url} target="_blank" rel="noreferrer" className="underline">Buka file</a><button disabled={busy || !references || (references[asset.url] || []).length > 0 || !asset.file_path?.startsWith('/uploads/')} onClick={() => remove(asset)} className="border-2 border-red-900 p-2 text-red-900 disabled:opacity-50">{(references?.[asset.url] || []).length ? 'Gambar sedang digunakan' : asset.file_path?.startsWith('/uploads/') ? 'Hapus file' : 'Aset website (dilindungi)'}</button></div>
    </article>)}</section>
  </>
}

const EVENT_FIELDS = [
  ['title','Judul acara'],['slug','Slug'],['theme','Tema'],['category','Kategori'],['eventDate','Tanggal','date'],['dateLabel','Label tanggal'],['eventTime','Waktu'],['location','Lokasi'],['description','Deskripsi','area'],['objectives','Tujuan (satu per baris)','array'],['participants','Peserta'],['highlights','Sorotan (satu per baris)','array'],['contact','Kontak'],['coverUrl','Poster','image','events'],['logoUrl','Logo','image','events'],['gallery','Galeri','imageList','events'],['aftermovieUrl','URL aftermovie'],['registrationUrl','URL pendaftaran'],['registrationOpen','Pendaftaran peserta dibuka','boolean'],['volunteerUrl','URL volunteer'],['volunteerOpen','Pendaftaran volunteer dibuka','boolean'],['status','Status','select',['active','archived']],['sortOrder','Urutan','number'],
]
const EXPLORE_FIELDS = [['title','Judul'],['tag','Kategori (pisahkan dengan koma, contoh: Video, Podcast)'],['thumbnailUrl','Thumbnail','image','explores'],['link','Tautan','url'],['timeLabel','Label durasi'],['publishedAt','Tanggal terbit','date'],['status','Status','select',['draft','published']],['sortOrder','Urutan','number']]
const UKB_FIELDS = [['name','Nama'],['departmentId','Dikelola oleh bidang','reference'],['description','Deskripsi','area'],['coverUrl','Sampul opsional','image','ukb'],['gallery','Galeri opsional','imageList','ukb'],['sortOrder','Urutan','number']]
const DEPARTMENT_FIELDS = [['name','Nama'],['slug','Slug'],['kind','Jenis','select',['dph','bidang']],['description','Profil','area'],['responsibilities','Tugas dan wewenang (satu per baris)','array'],['logoUrl','Logo','image','departments'],['thumbnailUrl','Thumbnail grup (landscape)','image','departments'],['photoUrl','Foto grup halaman bidang (portrait)','image','departments'],['sortOrder','Urutan','number']]
const MEMBER_FIELDS = [['name','Nama'],['position','Jabatan'],['departmentId','Bidang','reference'],['period','Periode'],['photoUrl','Foto','image','members'],['sortOrder','Urutan','number']]
const PROGRAM_FIELDS = [['title','Judul'],['departmentId','Bidang','reference'],['description','Deskripsi','area'],['period','Periode'],['status','Status','select',['planned','ongoing','done']],['achievement','Ketercapaian','area'],['eventId','Acara terkait (opsional)','reference'],['ukbId','UKB terkait (opsional)','reference'],['gallery','Galeri','imageList','programs'],['sortOrder','Urutan','number']]

function CrudModule({ name, load, save, remove, fields, labelField = 'title', choices = {} }) {
  const [items, setItems] = useState([]); const [form, setForm] = useState(null); const [initial, setInitial] = useState(''); const [confirming, setConfirming] = useState(false); const [error, setError] = useState(''); const [notice, setNotice] = useState(''); const [busy, setBusy] = useState(false)
  const refresh = useCallback(async () => {
    try { setItems(await load()); setError(''); return true }
    catch (cause) { setError(operationFailureMessage(cause, `Data ${name} tidak dapat dimuat.`)); return false }
  }, [load, name])
  useEffect(() => { refresh() }, [refresh])
  function edit(item) { setError(''); setNotice(''); const draft = (Object.fromEntries(fields.map(([key,,type]) => [key, ['array', 'imageList'].includes(type) ? (item?.[key] || []).join('\n') : item?.[key] ?? (type === 'boolean' ? false : '')]).concat([['id', item?.id || '']]))); setForm(draft); setInitial(JSON.stringify(draft)) }
  function close() { if (JSON.stringify(form) !== initial) setConfirming(true); else setForm(null) }
  function submit(event) { event.preventDefault(); setConfirming(true) }
  async function persist() {
    setConfirming(false); setBusy(true); setError(''); setNotice('')
    try {
      const input = { ...form }
      for (const [key,,type] of fields) if (type === 'reference' && !input[key]) input[key] = null
      for (const [key,,type] of fields) { if (type === 'array' || type === 'imageList') input[key] = String(input[key] || '').split('\n').map(v => v.trim()).filter(Boolean); if (type === 'number' && input[key] !== '') input[key] = Number(input[key]) }
      if (!input.id) delete input.id
      const result = await runCrudAction({ name, operation: input.id ? 'update' : 'insert', perform: () => save(input), reload: async () => { if (!await refresh()) throw new Error('reload failed') } })
      if (result.ok) { setForm(null); setNotice(result.notice) }
      else { setNotice(''); setError(result.error) }
    } catch (cause) { setNotice(''); setError(operationFailureMessage(cause, `Data ${name} gagal disimpan.`)) } finally { setBusy(false) }
  }
  async function erase(item) {
    if (!window.confirm(`Hapus ${item[labelField] || name}? Tindakan ini menghapus data terkait sesuai aturan database.`)) return
    setBusy(true); setError(''); setNotice('')
    try {
      const result = await runCrudAction({ name, operation: 'delete', perform: () => remove(item.id), reload: async () => { if (!await refresh()) throw new Error('reload failed') } })
      if (result.ok) setNotice(result.notice)
      else { setNotice(''); setError(result.error) }
    } catch (cause) { setNotice(''); setError(operationFailureMessage(cause, `Data ${name} gagal dihapus.`)) } finally { setBusy(false) }
  }
  return <><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-4xl font-bold">{name}</h1><button onClick={() => edit(null)} className="bg-[#8C0F15] px-4 py-3 font-bold text-white">Tambah {name.toLowerCase()}</button></div>
    {error && <Message error>{error}</Message>}{notice && <Message>{notice}</Message>}
    {form && <SidePanel title={`${form.id ? 'Edit' : 'Tambah'} ${name.toLowerCase()}`} onClose={close}>{error && <Message error>{error}</Message>}<form onSubmit={submit} className="grid gap-4">{fields.map(([key, label, type, options]) => {
      const update = value => setForm(current => ({ ...current, [key]: value }))
      const isWide = ['area', 'array', 'image', 'imageList'].includes(type)
      let control
      if (type === 'area') control = <RichTextarea value={form[key] ?? ''} onChange={update} />
      else if (type === 'array') control = <RichTextarea lists={false} rows={4} value={form[key] ?? ''} onChange={update} />
      else if (type === 'image') control = <MediaField label="" value={form[key] || ''} folder={options} onChange={update} />
      else if (type === 'imageList') control = <MediaListField label="" value={form[key] || ''} folder={options} onChange={update} />
      else if (type === 'select') control = <select value={form[key] ?? options[0]} onChange={event => update(event.target.value)} className="border-2 p-2">{options.map(option => <option key={option} value={option}>{option}</option>)}</select>
      else if (type === 'reference') control = <select value={form[key] ?? ''} onChange={event => update(event.target.value)} className="border-2 p-2"><option value="">{key === 'departmentId' ? 'Pilih bidang' : 'Tidak dihubungkan'}</option>{(choices[key] || []).map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
      else if (type === 'boolean') control = <input type="checkbox" checked={Boolean(form[key])} onChange={event => update(event.target.checked)} className="h-5 w-5" />
      else control = <input type={type === 'date' || type === 'number' || type === 'url' ? type : 'text'} value={form[key] ?? ''} onChange={event => update(event.target.value)} className="border-2 p-2" />
      if (['image', 'imageList', 'area', 'array'].includes(type)) return <div key={key} className="grid gap-1 md:col-span-2"><span>{label}</span>{control}</div>
      return <label key={key} className={`grid gap-1 ${isWide ? 'md:col-span-2' : ''}`}>{label}{control}</label>
    })}<div className="admin-panel-actions"><button disabled={busy} className="btn-save">{busy ? 'Menyimpan…' : 'Simpan'}</button><button type="button" onClick={close}>Batal</button></div></form></SidePanel>}
    {confirming && <ConfirmSave onSave={persist} onDiscard={() => { setConfirming(false); setForm(null); setError('') }} onCancel={() => setConfirming(false)} />}
    <div className="admin-list mt-6 grid">{items.map(item => <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-2 border-[#4A070A] bg-white p-4"><div><strong>{item[labelField] || item.name || item.code || '(tanpa judul)'}</strong><p className="text-sm">{item.status || item.kind || item.period || item.slug || ''}</p></div><div className="flex gap-2"><button onClick={() => edit(item)} className="border-2 px-3 py-2">Edit</button><button disabled={busy} onClick={() => erase(item)} className="border-2 border-red-900 px-3 py-2 text-red-900">Hapus</button></div></article>)}{items.length === 0 && !error && <p>Belum ada data.</p>}</div>
  </>
}

function UkbAdmin() {
  const [departments, setDepartments] = useState([]); const [error, setError] = useState('')
  useEffect(() => { fetchAdminDepartments().then(setDepartments).catch(cause => setError(cause.message)) }, [])
  const choices = { departmentId: departments.map(d => ({ value: d.id, label: d.name })) }
  return <>{error && <Message error>{error}</Message>}<CrudModule name="UKB" load={fetchAdminUkb} save={saveUkb} remove={removeUkb} fields={UKB_FIELDS} labelField="name" choices={choices} /></>
}

function ProfileAdmin() {
  const [departments, setDepartments] = useState([]); const [events, setEvents] = useState([]); const [units, setUnits] = useState([]); const [error, setError] = useState('')
  useEffect(() => { Promise.all([fetchAdminDepartments(), fetchAdminEvents(), fetchAdminUkb()]).then(([d, e, u]) => { setDepartments(d); setEvents(e); setUnits(u) }).catch(cause => setError(cause.message)) }, [])
  const choices = { departmentId: departments.map(d => ({ value: d.id, label: `${d.name} (${d.kind})` })), eventId: events.map(e => ({ value: e.id, label: e.title })), ukbId: units.map(u => ({ value: u.id, label: u.name })) }
  return <div className="grid gap-12">{error && <Message error>{error}</Message>}<CrudModule name="Bidang" load={fetchAdminDepartments} save={saveDepartment} remove={removeDepartment} fields={DEPARTMENT_FIELDS} labelField="name" /><CrudModule name="Pengurus" load={fetchAdminMembers} save={saveMember} remove={removeMember} fields={MEMBER_FIELDS} labelField="name" choices={choices} /><CrudModule name="Program kerja" load={fetchAdminPrograms} save={saveProgram} remove={removeProgram} fields={PROGRAM_FIELDS} choices={choices} /></div>
}

function SettingsEditor() {
  const [settings, setSettings] = useState(null); const [saved, setSaved] = useState(null); const [confirming, setConfirming] = useState(false); const [error, setError] = useState(''); const [notice, setNotice] = useState(''); const [busy, setBusy] = useState(false)
  useEffect(() => { fetchAdminSettings().then(data => { const next = { ...data, socials: data.socials?.length ? data.socials : fallbackSettings.socials }; setSettings(next); setSaved(next) }).catch(cause => setError(cause.message)) }, [])
  if (!settings) return <><h1 className="text-4xl font-bold">Pengaturan situs</h1>{error ? <Message error>{error}</Message> : <p>Memuat…</p>}</>
  const fields = [['orgName','Nama organisasi'],['foundedDate','Tanggal berdiri','date'],['historyText','Sejarah','area'],['heroHeadline','Judul hero'],['heroSubheadline','Subjudul hero'],['heroDescription','Deskripsi hero','area'],['heroCtaLabel','Label tombol hero'],['heroImageUrl','Gambar hero','image','site'],['profileImageUrl','Foto Tentang Kami / Kabinet','image','site'],['aboutText','Tentang HIMATIKA','area'],['vision','Visi','area'],['missions','Misi (satu per baris)','array'],['stats','Statistik beranda (satu per baris: nilai | label, mis. 50+ | Anggota aktif). Tahun perjalanan dihitung otomatis dari tanggal berdiri. Angka awal bersifat sementara sampai dikonfirmasi pengurus.','stats'],['logoUrl','Logo','image','site'],['faviconUrl','Favicon','image','site'],['orgChartUrl','Bagan organisasi','image','site'],['cabinetName','Nama kabinet'],['cabinetPeriod','Periode kabinet'],['cabinetMotto','Semboyan kabinet'],['cabinetDescription','Deskripsi kabinet','area'],['cabinetLogoUrl','Logo kabinet','image','site'],['contactIntro','Pengantar kontak','area'],['contactAddress','Alamat'],['contactWhatsapp','WhatsApp'],['contactEmail','Email'],['mapsEmbedUrl','URL embed peta','url']]
  function submit(event) { event.preventDefault(); setConfirming(true) }
  async function persist() {
    setConfirming(false); setError(''); setNotice(''); setBusy(true)
    try {
      const input = { ...settings, missions: String(settings.missions || '').split('\n').map(v => v.trim()).filter(Boolean) }
      const result = await saveSettings(input); setSettings(result); setSaved(result); setNotice('Pengaturan situs berhasil disimpan.')
    } catch (cause) { setError(operationFailureMessage(cause, 'Pengaturan situs gagal disimpan.')) }
    finally { setBusy(false) }
  }
  return <><h1 className="text-4xl font-bold">Pengaturan situs</h1><p className="mt-2">Akses hanya untuk role admin; RLS tetap menjadi pengaman akhir.</p>{error && <Message error>{error}</Message>}{notice && <Message>{notice}</Message>}<form onSubmit={submit} className="mt-6 grid gap-4 border-2 border-[#4A070A] bg-white p-5 md:grid-cols-2">{fields.map(([key, label, type, folder]) => {
    const update = value => setSettings(current => ({ ...current, [key]: value }))
    const wide = ['area', 'array', 'stats', 'image'].includes(type)
    let control
    if (type === 'image') control = <MediaField label="" value={settings[key] || ''} folder={folder} onChange={update} />
    else if (type === 'area') control = <RichTextarea value={settings[key] || ''} onChange={update} />
    else if (type === 'array') control = <RichTextarea lists={false} value={Array.isArray(settings[key]) ? settings[key].join('\n') : settings[key] || ''} onChange={update} />
    else if (type === 'stats') control = <textarea rows={type === 'area' ? 5 : 4} value={type === 'stats' ? (typeof settings[key] === 'string' ? settings[key] : statsToLines(settings[key])) : type === 'array' ? (Array.isArray(settings[key]) ? settings[key].join('\n') : settings[key] || '') : settings[key] || ''} onChange={event => update(event.target.value)} className="border-2 p-2" />
    else control = <input type={type || 'text'} value={settings[key] || ''} onChange={event => update(event.target.value)} className="border-2 p-2" />
    if (['image', 'area', 'array'].includes(type)) return <div key={key} className="grid gap-1 md:col-span-2"><span>{label}</span>{control}</div>
    return <label key={key} className={`grid gap-1 ${wide ? 'md:col-span-2' : ''}`}>{label}{control}</label>
  })}{settings.cabinetPhilosophy === undefined ? <p className="md:col-span-2 font-bold">Filosofi dan sejarah kabinet belum bisa diisi: jalankan 011_himatika_cabinet_section.sql di Supabase.</p> : <><CabinetItems legend="Filosofi logo kabinet" titleLabel="Nama unsur logo" withText addLabel="+ Tambah filosofi" items={settings.cabinetPhilosophy} onChange={cabinetPhilosophy => setSettings(current => ({ ...current, cabinetPhilosophy }))} /><CabinetItems legend="Kabinet sebelumnya" titleLabel="Nama kabinet dan periode" addLabel="+ Tambah kabinet" items={settings.cabinetHistory || []} onChange={cabinetHistory => setSettings(current => ({ ...current, cabinetHistory }))} /></>}<LinksEditor links={settings.socials || []} onChange={socials => setSettings(current => ({ ...current, socials }))} /><button disabled={busy} className="btn-save md:col-span-2">{busy ? 'Menyimpan…' : 'Simpan pengaturan'}</button></form>{confirming && <ConfirmSave onSave={persist} onDiscard={() => { setConfirming(false); setSettings(saved); setNotice('Perubahan dibuang.') }} onCancel={() => setConfirming(false)} />}</>
}

export default function AdminApp() {
  return <Routes>
    <Route path="/admin/login" element={<Login />} />
    <Route path="/admin" element={<Guard><AdminLayout><Dashboard /></AdminLayout></Guard>} />
    <Route path="/admin/media" element={<Guard><AdminLayout><MediaLibrary /></AdminLayout></Guard>} />
    <Route path="/admin/events" element={<Guard><AdminLayout><CrudModule name="Acara" load={fetchAdminEvents} save={saveEvent} remove={removeEvent} fields={EVENT_FIELDS} /></AdminLayout></Guard>} />
    <Route path="/admin/explore" element={<Guard><AdminLayout><CrudModule name="Eksplorasi" load={fetchAdminExplores} save={saveExplore} remove={removeExplore} fields={EXPLORE_FIELDS} /></AdminLayout></Guard>} />
    <Route path="/admin/ukb" element={<Guard><AdminLayout><UkbAdmin /></AdminLayout></Guard>} />
    <Route path="/admin/profil" element={<Guard><AdminLayout><ProfileAdmin /></AdminLayout></Guard>} />
    <Route path="/admin/settings" element={<Guard adminOnly><AdminLayout><SettingsEditor /></AdminLayout></Guard>} />
    <Route path="*" element={<Navigate to="/admin" replace />} />
  </Routes>
}
