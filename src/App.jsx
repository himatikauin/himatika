import { useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import AdminApp from './admin/AdminApp'
import { fallbackSettings } from './data/fallback'
import { socials as socialIcons } from './data/socials'
import { fetchSiteContent, buildProfile, groupEvents, canRegister, canVolunteer, exploreCategories, filterExplores, EXPLORE_PAGE_SIZE, fetchEventBySlug } from './lib/himatikaApi'

const menu = [['Beranda','/'],['Profil','/profil'],['Eksplorasi','/eksplorasi'],['Acara','/acara'],['Kontak','/kontak']]
function useContent() {
  const [data,setData]=useState(null)
  useEffect(()=>{let live=true; fetchSiteContent().then(value=>{if(live)setData(value)});return()=>{live=false}},[])
  return data
}
function Header(){const [open,setOpen]=useState(false),[scrolled,setScrolled]=useState(false);const location=useLocation();useEffect(()=>setOpen(false),[location.pathname]);useEffect(()=>{const update=()=>setScrolled(window.scrollY>8);update();window.addEventListener('scroll',update,{passive:true});return()=>window.removeEventListener('scroll',update)},[]);useEffect(()=>{if(!open)return;const key=e=>{if(e.key==='Escape')setOpen(false)};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[open]);return <header className={`site-header${scrolled?' is-scrolled':''}`}><Link className="wordmark" to="/" aria-label="HIMATIKA, beranda"><img src="https://ik.imagekit.io/sp33ajhm6/assets/brand/logo_himatika_round.webp?updatedAt=1797805200289" alt="Logo resmi HIMATIKA" width="44" height="44"/></Link><nav className="desktop-nav" aria-label="Navigasi utama">{menu.map(([label,url])=><Link key={url} aria-current={location.pathname===url?'page':undefined} to={url}>{label}</Link>)}</nav><Link className="button header-cta" to="/kontak">Hubungi</Link><button className="menu-toggle" aria-expanded={open} aria-controls="mobile-menu" onClick={()=>setOpen(v=>!v)}>{open?'TUTUP ×':'MENU ☰'}</button>{open&&<nav id="mobile-menu" className="mobile-nav" aria-label="Navigasi utama">{menu.map(([label,url])=><Link key={url} aria-current={location.pathname===url?'page':undefined} to={url}>{label}</Link>)}<Link className="button" to="/kontak">Hubungi</Link></nav>}</header>}
function SocialLinks({items}) {
 const links=items?.length?items:socialIcons.map(s=>({platform:s.name.toLowerCase(),label:s.name,url:s.url}))
 return <div className="social-links">{links.map(s=>{
   const match=socialIcons.find(x=>x.name.toLowerCase()===(s.platform||s.name||'').toLowerCase())
   const Icon=match?.icon
   return <a key={s.platform||s.url} href={s.url} target="_blank" rel="noopener noreferrer">{Icon&&<Icon className="social-icon"/>}{s.label||s.name||match?.name}</a>
 })}</div>
}
function Footer({settings}){return <footer className="footer"><div className="page-container footer-grid"><div><p className="eyebrow">HIMATIKA // UIN SGD BANDUNG</p><h2>Belajar. Berkarya.<br/><i>Mengabdi.</i></h2></div><div><p>{settings?.contactAddress||'Himpunan Mahasiswa Pendidikan Matematika'}</p><SocialLinks items={settings?.socials}/><p className="muted">© {new Date().getFullYear()} HIMATIKA UIN Sunan Gunung Djati Bandung</p></div></div></footer>}
function Shell({children,settings}){return <><Header/><main>{children}</main><Footer settings={settings}/></>}
function Eyebrow({n,children}){return <p className="eyebrow">{n} / {children}</p>}
function Empty({children='Konten sedang disiapkan.'}){return <div className="empty"><b>∞</b><p>{children}</p></div>}
function Image({src,alt='',className=''}) {
  const [failed,setFailed]=useState(false)
  const isHero=className.split(' ').includes('hero-image')
  const isMember=className.split(' ').includes('department-member-photo')
  const width=isHero?2560:isMember?600:className.split(' ').includes('department-group-image')?1080:1200
  const url=src?.includes('ik.imagekit.io')?`${src}${src.includes('?')?'&':'?'}tr=w-${width},q-90,f-auto`:src
  return src&&!failed?<img className={className} src={url} alt={alt} loading={isHero?'eager':'lazy'} fetchPriority={isHero?'high':'auto'} onError={()=>setFailed(true)}/>:<div className={`image-placeholder ${className}`} aria-label={alt||'Ilustrasi simbol matematika'}><span>Σ</span><span>π</span><span>∞</span></div>
}
function EventCard({event,index,onOpen}) {
  const upcoming=Boolean(event.eventDate)&&event.eventDate>=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta'}).format(new Date());
  return <button type="button" className="editorial-card clickable-card event-summary-card" onClick={()=>onOpen(event)}>
    <div className="card-image-button event-thumbnail card-thumbnail"><Image src={event.coverUrl} alt={`Dokumentasi ${event.title}`} className="card-thumbnail-image"/><span className="card-thumbnail-overlay" aria-hidden="true"/>{event.logoUrl&&<Image src={event.logoUrl} alt={`Logo ${event.title}`} className="event-thumbnail-logo"/>}</div>
    <div className="card-content"><p className="eyebrow">PROG // {String(index+1).padStart(2,'0')} <span className="tag">{event.category||'Acara'}</span></p>
    <span className={`badge ${upcoming?'upcoming':'archive'}`}>{upcoming?'MENDATANG':'ARSIP'}</span>
    <h3>{event.title}</h3><p>{event.theme||event.description}</p><span className="text-action">Lihat ringkasan</span></div>
  </button>
}
function EventDialog({event,onClose}) {
  useEffect(()=>{
    const old=document.body.style.overflow; document.body.style.overflow='hidden';
    const previous=document.activeElement;
    const dialog=document.getElementById('event-summary-dialog');
    const close=dialog?.querySelector('.dialog-close'); close?.focus();
    const key=e=>{
      if(e.key==='Escape'){e.preventDefault();onClose();}
      if(e.key==='Tab'&&dialog){
        const items=[...dialog.querySelectorAll('a[href],button:not([disabled]),[tabindex="0"]')];
        const first=items[0],last=items[items.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
      }
    };
    window.addEventListener('keydown',key);
    return()=>{document.body.style.overflow=old;window.removeEventListener('keydown',key);previous?.focus?.();};
  },[onClose]);
  return <div className="dialog-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}>
    <section id="event-summary-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" className="dialog event-summary-dialog">
      <button type="button" className="dialog-close" aria-label="Tutup ringkasan acara" onClick={onClose}>×</button>
      <Image src={event.coverUrl} alt={`Dokumentasi ${event.title}`} className="dialog-image"/>
      <div className="dialog-copy">
        <Eyebrow n="ACARA">{event.category||'HIMATIKA'}</Eyebrow>
        <div className="event-summary-heading">
          {event.logoUrl&&<Image src={event.logoUrl} alt={`Logo ${event.title}`} className="identity-logo event-detail-logo"/>}
          <h2 id="dialog-title">{event.title}</h2>
        </div>
        <div className="event-summary-theme">{event.theme&&<p>{event.theme}</p>}</div>
        <p className="event-summary-date">{event.dateLabel||event.eventDate||'Tanggal akan diumumkan'}{event.location?` · ${event.location}`:''}</p>
        <div className="event-summary-description" tabIndex={0} aria-label="Deskripsi acara"><p>{event.description||'Deskripsi acara belum tersedia.'}</p></div>
        <div className="actions event-summary-actions">
          {canRegister(event)&&<a className="button" target="_blank" rel="noopener noreferrer" href={event.registrationUrl}>Daftar sebagai Peserta</a>}
          {canVolunteer(event)&&<a className="button" target="_blank" rel="noopener noreferrer" href={event.volunteerUrl}>Daftar Volunteer / Panitia</a>}
          <Link className="text-action" to={`/acara/${event.slug}`} onClick={onClose}>Lihat selengkapnya</Link>
        </div>
      </div>
    </section>
  </div>
}
function Home({data,onEvent}){
 const s=data.settings, stats=data.homeStats||[];
 return <>
 <section className="hero" id="home">
   <Image src={s.heroImageUrl||"https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=2200&q=90"} alt="Kegiatan mahasiswa" className="hero-image"/>
   <div className="container hero-copy"><Eyebrow n="HIMPUNAN MAHASISWA">PENDIDIKAN MATEMATIKA · EST. 1999</Eyebrow>
   <h1>{s.heroHeadline||'Lebih dari Sekadar Angka,'} <p><i>{s.heroSubheadline||'Kami adalah Keluarga.'}</i></p></h1>
   <p>{s.heroDescription||s.aboutText||'Ruang mahasiswa Pendidikan Matematika untuk belajar, berkarya, dan mengabdi.'}</p>
   <div className="hero-actions"><Link className="button button-light" to="/acara">Lihat Kegiatan Kami</Link><Link className="button hero-secondary" to="/profil">Kenali HIMATIKA</Link></div></div>
   <div className="hero-index"><span>HIMATIKA / BANDUNG</span><span>SCROLL TO EXPLORE ↓</span></div>
 </section>
 <section className="section container home-profile">
 <div className="section-label"><span>01 /</span> TENTANG KAMI</div>
 <div className="intro-photo"><Image src={s.profileImageUrl||"https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1800&q=85"} alt="Kebersamaan mahasiswa"/>
 <span className="photo-caption">HIMATIKA — TUMBUH BERSAMA SEJAK 1999</span></div>
 {stats.length>0&&<div className="stats-grid">{stats.map((x,i)=><div className="stat" key={i}><strong>{x.value}</strong><span>{x.label}</span></div>)}</div>}
 <div className="intro-grid"><div><h2>Satu himpunan,<br/> banyak cerita,<br/><i>satu keluarga.</i></h2>{s.orgChartUrl&&<figure className="cabinet-chart"><Image src={s.orgChartUrl} alt={`Struktur kabinet ${s.cabinetName||'HIMATIKA'}`}/><figcaption>Struktur kabinet {s.cabinetName}</figcaption></figure>}</div><div><Eyebrow n="PROFIL">MENGENAL HIMATIKA</Eyebrow><h2>Tempat ide <i>menjadi aksi.</i></h2><p>{s.aboutText||s.historyText||'Himpunan Mahasiswa Pendidikan Matematika UIN Sunan Gunung Djati Bandung.'}</p><Link className="button home-profile-button" to="/profil">Kenali Kami</Link></div></div>
 </section>
 <section className="section section-muted"><div className="container"><div className="section-label"><span>02 /</span> RUANG PENGEMBANGAN</div><div className="section-heading"><h2>Temukan ruang<br/><i>bertumbuh.</i></h2><Link className="text-action" to="/eksplorasi">Jelajahi UKB</Link></div><div className="ukb-grid">{data.ukb.map((x,i)=><Link className="ukb-card" key={x.id} to={'/eksplorasi/ukb/'+x.code.toLowerCase()}><span className="eyebrow">UKB // {String(i+1).padStart(2,'0')}</span><strong>{x.code}</strong><h3>{x.name}</h3><p>{x.description||'Profil dan dokumentasi unit.'}</p><span className="text-action">Kenali lebih dekat</span></Link>)}</div></div></section>
 <section className="section"><div className="container"><div className="section-label"><span>03 /</span> JEJAK PRESTASI & KONTRIBUSI</div><div className="section-heading"><h2>Ruang untuk<br/><i>berdampak.</i></h2><Link className="text-action" to="/acara">Semua acara</Link></div><div className="card-grid">{data.events.slice(0,4).map((e,i)=><EventCard key={e.id} event={e} index={i} onOpen={onEvent}/>)}</div></div></section>
 <section className="section section-muted"><div className="container"><div className="section-label"><span>04 /</span> KANAL EKSPLORASI</div><div className="section-heading"><h2>Temukan sisi<br/><i>lain HIMATIKA.</i></h2><Link className="text-action" to="/eksplorasi">Semua eksplorasi</Link></div><div className="card-grid">{data.explores.slice(0,4).map((e,i)=><ExploreCard key={e.id} item={e} index={i}/>)}</div></div></section>
 <section className="contact-band"><div className="container"><div className="section-label"><span>05 /</span> TERHUBUNG DENGAN KAMI</div><h2>Ada gagasan untuk <i>dibagikan?</i></h2><Link className="button button-light" to="/kontak">Hubungi HIMATIKA</Link></div></section>
 </>}
function ExploreCard({item,index}) {
  return <a className="editorial-card clickable-card" href={item.link} target="_blank" rel="noopener noreferrer">
    <div className="card-image-button"><Image src={item.thumbnailUrl} alt={item.title}/></div>
    <div className="card-content"><p className="eyebrow">EXPLORE // {String(index+1).padStart(2,'0')} <span className="tag">{item.tag||'HIMATIKA'}</span></p>
    <h3>{item.title}</h3><p>{item.timeLabel}</p><span className="text-action">Buka konten</span></div>
  </a>
}
function ExplorePage({data}){const [cat,setCat]=useState('all'),[query,setQuery]=useState(''),[limit,setLimit]=useState(EXPLORE_PAGE_SIZE),[loadingMore,setLoadingMore]=useState(false);const cats=exploreCategories(data.explores);const items=filterExplores(data.explores,{category:cat,query});function reset(){setCat('all');setQuery('');setLimit(EXPLORE_PAGE_SIZE)}function loadMore(){setLoadingMore(true);window.setTimeout(()=>{setLimit(v=>v+EXPLORE_PAGE_SIZE);setLoadingMore(false)},180)}return <><PageIntro n="01" title={<>Eksplorasi <i>gagasan.</i></>} text="Karya, percakapan, dan dokumentasi dari keluarga HIMATIKA."/><section className="container section"><div className="explore-tools"><label className="search-label">Cari konten<input value={query} onChange={e=>{setQuery(e.target.value);setLimit(EXPLORE_PAGE_SIZE)}} type="search" placeholder="Judul atau kategori…"/></label><span className="explore-count" aria-live="polite">Menampilkan {Math.min(items.length,limit)} dari {items.length} konten</span></div><div className="chips" aria-label="Filter kategori"><button aria-pressed={cat==='all'} className={cat==='all'?'selected':''} onClick={()=>setCat('all')}>Semua</button>{cats.map(c=><button aria-pressed={cat===c.key} className={cat===c.key?'selected':''} key={c.key} onClick={()=>setCat(c.key)}>{c.label}</button>)}{(cat!=='all'||query)&&<button className="clear-filter" onClick={reset}>Hapus filter ×</button>}</div>{items.length?<div className="card-grid">{items.slice(0,limit).map((item,i)=><ExploreCard key={item.id} item={item} index={i}/>)}</div>:<Empty>Tidak ada konten yang cocok. Coba kata kunci atau kategori lain.</Empty>}{items.length>limit&&<button className="button load-more" disabled={loadingMore} onClick={loadMore}>{loadingMore?'Memuat konten…':'Muat lebih banyak'}</button>}</section><section className="section section-muted"><div className="container"><Eyebrow n="02">RUANG PENGEMBANGAN</Eyebrow><div className="section-heading"><h2>Temukan ruang <i>bertumbuh.</i></h2><p>Lebih dekat dengan komunitas dan ruang pengembangan di HIMATIKA.</p></div><div className="ukb-grid">{data.ukb.map((x,i)=><Link className="ukb-card" key={x.id} to={`/eksplorasi/ukb/${x.code.toLowerCase()}`}><span className="eyebrow">UKB // {String(i+1).padStart(2,'0')}</span><strong>{x.code}</strong><h3>{x.name}</h3><p>{x.description||'Profil dan dokumentasi unit akan ditampilkan setelah data tersedia.'}</p><span className="text-action">Kenali lebih dekat</span></Link>)}</div></div></section></>}
function PageIntro({n,title,text}){return <section className="page-intro container"><Eyebrow n={n}>HIMATIKA UIN SGD BANDUNG</Eyebrow><h1>{title}</h1>{text&&<p>{text}</p>}</section>}
function ProfilePage({data}){const s=data.settings,p=buildProfile(data.departments,data.members,data.programs,s.cabinetPeriod);return <><PageIntro n="01" title={<>Mengenal <i>HIMATIKA.</i></>} text={s.aboutText||s.historyText}/><section className="container section" id="mengenal"><div className="profile-columns"><div><Eyebrow n="SEJARAH">SEJAK 2 DESEMBER 1999</Eyebrow><h2>Berakar dalam <i>kebersamaan.</i></h2><p>{s.historyText||'HIMATIKA menjadi ruang belajar, berkarya, dan mengabdi bagi mahasiswa Pendidikan Matematika.'}</p>{s.profileImageUrl&&<figure className="profile-cabinet-photo"><Image src={s.profileImageUrl} alt="Foto kabinet HIMATIKA"/></figure>}{s.orgChartUrl&&<figure className="cabinet-chart"><Image src={s.orgChartUrl} alt={`Struktur kabinet ${s.cabinetName||'HIMATIKA'}`}/><figcaption>Struktur kabinet {s.cabinetName}</figcaption></figure>}</div><div><Eyebrow n="ARAH GERAK">VISI & MISI</Eyebrow><h2>{s.vision||'Tumbuh bersama melalui pendidikan dan pengabdian.'}</h2><ol>{(s.missions||[]).map(m=><li key={m}>{m}</li>)}</ol></div></div></section><section className="section section-muted" id="bidang"><div className="container"><Eyebrow n="02">MEET THE PEOPLE</Eyebrow><h2>Kenali setiap <i>bidang.</i></h2><div className="people-grid">{p.dph&&<DeptCard department={p.dph} index={0}/ >}{p.bidang.map((d,i)=><DeptCard key={d.id} department={d} index={i+1}/>)}</div></div></section></>}
function DeptCard({department,index}) {
  return <Link className="dept-card clickable-card" to={`/profil/bidang/${department.slug}`}>
    <div className="dept-symbol card-thumbnail">{department.thumbnailUrl||department.photoUrl?<><Image src={department.thumbnailUrl||department.photoUrl} alt={`Foto grup ${department.name}`} className="card-thumbnail-image"/><span className="card-thumbnail-overlay" aria-hidden="true"/>{department.logoUrl&&<Image src={department.logoUrl} alt={`Logo ${department.name}`} className="department-thumbnail-logo"/>}</>:department.logoUrl?<Image src={department.logoUrl} alt={`Logo ${department.name}`} className="department-logo-fallback"/>:<span>Σ</span>}</div>
    <p className="eyebrow">{department.kind==='dph'?'DPH':'BIDANG'} // {String(index).padStart(2,'0')}</p>
    <h3>{department.name}</h3><p>{department.description||'Profil bidang belum ditambahkan.'}</p>
    <span>{department.members.length} pengurus</span><span className="text-action">Kenali bidang</span>
  </Link>
}
function DepartmentPage({data}) {
  const {slug}=useParams()
  const profile=buildProfile(data.departments,data.members,data.programs,data.settings.cabinetPeriod)
  const dept=[profile.dph,...profile.bidang].find(d=>d?.slug===slug)
  if(!dept)return <PageIntro n="404" title={<>Bidang tidak <i>ditemukan.</i></>}/>
  return <>
    <PageIntro n={dept.kind==='dph'?'DPH':'BIDANG'} title={<>{dept.name} <i>HIMATIKA.</i></>} text={dept.description}/>
    <section className="container section department-profile">
      <div className={`department-layout${dept.photoUrl ? "" : " department-layout--no-photo"}`}>
        {dept.photoUrl&&<figure className="department-group-photo"><Image key={dept.photoUrl} src={dept.photoUrl} alt={`Foto grup ${dept.name}`} className="department-group-image"/><figcaption>Foto grup · {dept.name}</figcaption></figure>}
        <div className="department-side">
          <section className="department-members-section">
            <div className="department-members-heading">
              {dept.logoUrl&&<Image src={dept.logoUrl} alt={`Logo ${dept.name}`} className="identity-logo department-detail-logo"/>}
              <div>
                <Eyebrow n="Pengurus bidang">{data.settings.cabinetPeriod||'PERIODE AKTIF'}</Eyebrow>
                <h2>Pengurus <i>bidang.</i></h2>
              </div>
            </div>
            {dept.members.length?<div className="department-members">{dept.members.map(x=><article className="department-member" key={x.id}>
              {x.photoUrl?<Image key={x.photoUrl} src={x.photoUrl} alt={`Foto ${x.name}`} className="department-member-photo"/>:<div className="department-member-initial" aria-hidden="true">{x.name?.trim().charAt(0)||'Σ'}</div>}
              <div><h3>{x.name}</h3><p>{x.position||'Pengurus'}</p></div>
            </article>)}</div>:<Empty>Daftar pengurus belum tersedia.</Empty>}
          </section>
        </div>
      </div>
      <section className="department-responsibilities">
        <p className="eyebrow">Tugas dan Wewenang Bidang</p>
        {dept.responsibilities.length?<ul>{dept.responsibilities.map((x,i)=><li key={i}>{x}</li>)}</ul>:<Empty>Informasi tanggung jawab belum tersedia.</Empty>}
      </section>
      <section className="department-programs">
        <Eyebrow n="PROGRAM KERJA">PROGRAM // {dept.programs.length}</Eyebrow>
        {dept.programs.length?dept.programs.map((x,i)=><details className="program-detail" key={x.id}><summary><span>{String(i+1).padStart(2,'0')} / {x.title}</span><b>{x.status==='done'?'Terlaksana':x.status==='ongoing'?'Berjalan':'Direncanakan'}</b></summary><p>{x.description}</p>{x.achievement&&<p><b>Ketercapaian:</b> {x.achievement}</p>}{x.gallery?.map(url=><Image key={url} src={url} alt={`Dokumentasi ${x.title}`} className="program-image"/>)}{x.eventId&&<Link className="text-action" to="/acara">Lihat acara terkait</Link>}</details>):<Empty>Program kerja belum tersedia.</Empty>}
      </section>
    </section>
  </>
}
function EventPage({data,onEvent}){const [tab,setTab]=useState('upcoming');const groups=groupEvents(data.events);const list=groups[tab];return <><PageIntro n="01" title={<>Kegiatan dalam <i>gerak.</i></>} text="Temui kami di ruang belajar, kolaborasi, dan pengabdian."/><section className="container section"><div className="chips"><button className={tab==='upcoming'?'selected':''} onClick={()=>setTab('upcoming')}>Mendatang · {groups.upcoming.length}</button><button className={tab==='documentation'?'selected':''} onClick={()=>setTab('documentation')}>Dokumentasi · {groups.documentation.length}</button></div>{list.length?<div className="card-grid">{list.map((e,i)=><EventCard key={e.id} event={e} index={i} onOpen={onEvent}/>)}</div>:<Empty>{tab==='upcoming'?'Belum ada acara mendatang.':'Dokumentasi acara belum tersedia.'}</Empty>}</section></>}
function EventDetail({onEvent}){const {slug}=useParams();const [event,setEvent]=useState(null),[done,setDone]=useState(false);useEffect(()=>{let live=true;fetchEventBySlug(slug).then(x=>{if(live){setEvent(x);setDone(true)}});return()=>{live=false}},[slug]);if(!done)return <PageIntro n="MEMUAT" title="Memuat acara…"/>;if(!event)return <PageIntro n="404" title={<>Acara tidak <i>ditemukan.</i></>}/>;const g=Boolean(event.eventDate)&&event.eventDate>=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta'}).format(new Date());return <article className="container detail-page"><Link className="text-action" to="/acara">← Kembali ke acara</Link><Image src={event.coverUrl} alt={`Poster ${event.title}`} className="detail-cover"/><Eyebrow n={g?'MENDATANG':'ARSIP'}>{event.category}</Eyebrow><div className="event-title-row">{event.logoUrl&&<Image src={event.logoUrl} alt={`Logo ${event.title}`} className="identity-logo event-detail-logo"/>}<h1>{event.title}</h1></div>{event.theme&&<h2>{event.theme}</h2>}<p className="detail-meta">{event.dateLabel||event.eventDate} {event.eventTime&&`· ${event.eventTime}`} {event.location&&`· ${event.location}`}</p><p className="detail-description">{event.description}</p><div className="actions">{canRegister(event)&&<a className="button" href={event.registrationUrl} target="_blank" rel="noopener noreferrer">Daftar sebagai Peserta</a>}{canVolunteer(event)&&<a className="button" href={event.volunteerUrl} target="_blank" rel="noopener noreferrer">Daftar sebagai Volunteer / Panitia</a>}<button className="text-action" onClick={()=>onEvent(event)}>Ringkasan acara</button></div>{event.objectives?.length>0&&<DetailList title="Tujuan" items={event.objectives}/ >}{event.participants&&<DetailText title="Peserta" text={event.participants}/ >}{event.highlights?.length>0&&<DetailList title="Sorotan" items={event.highlights}/ >}{event.contact&&<DetailText title="Kontak" text={event.contact}/ >}{(event.gallery||[]).length>0&&<div className="gallery">{event.gallery.map(x=><Image key={x} src={x} alt={`Dokumentasi ${event.title}`}/>)}</div>}{event.aftermovieUrl&&<a className="text-action" href={event.aftermovieUrl} target="_blank" rel="noopener noreferrer">Tonton aftermovie</a>}</article>}
function DetailList({title,items}){return <section className="detail-block"><h2>{title}</h2><ul>{items.map((x,i)=><li key={i}>{x}</li>)}</ul></section>}function DetailText({title,text}){return <section className="detail-block"><h2>{title}</h2><p>{text}</p></section>}
function UkbPage({data}){const {kode}=useParams();const item=data.ukb.find(x=>x.code.toLowerCase()===kode.toLowerCase());if(!item)return <PageIntro n="404" title={<>Unit tidak <i>ditemukan.</i></>}/>;return <><PageIntro n={`UKB // ${item.code}`} title={<>{item.name} <i>HIMATIKA.</i></>} text={item.description}/><section className="container section"><Image src={item.coverUrl} alt={`Sampul ${item.name}`} className="detail-cover"/>{item.gallery?.length?<div className="gallery">{item.gallery.map(x=><Image key={x} src={x} alt={`Dokumentasi ${item.name}`}/>)}</div>:<Empty>Dokumentasi unit belum tersedia.</Empty>}</section></>}
function ContactPage({settings}){const [status,setStatus]=useState(''),[busy,setBusy]=useState(false);async function send(e){e.preventDefault();const formEl=e.currentTarget;setBusy(true);setStatus('');try{const key=import.meta.env.VITE_WEB3FORMS_KEY||'f029b709-11be-4b68-8e90-c02914b101c1';if(!key)throw new Error('Form kontak sedang tidak tersedia. Silakan hubungi melalui media sosial.');const form=new FormData(formEl);form.append('access_key',key);form.append('subject','Pesan dari website HIMATIKA');const response=await fetch('https://api.web3forms.com/submit',{method:'POST',body:form});const result=await response.json();if(!response.ok||!result.success)throw new Error(result.message||'Pesan gagal dikirim.');formEl.reset();setStatus('Pesan berhasil dikirim. Terima kasih!')}catch(error){setStatus(error.message||'Layanan sedang mengalami kendala.')}finally{setBusy(false)}}return <><PageIntro n="01" title={<>Mari <i>terhubung.</i></>} text={settings.contactIntro}/><section className="container section contact-layout"><div><Eyebrow n="KUNJUNGI">SEKRETARIAT</Eyebrow><p>{settings.contactAddress||'Informasi alamat belum tersedia.'}</p>{settings.contactWhatsapp&&<p><a href={`https://wa.me/${settings.contactWhatsapp.replace(/\D/g,'')}`} target="_blank" rel="noopener noreferrer">WhatsApp · {settings.contactWhatsapp}</a></p>}{settings.contactEmail&&<p><a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></p>}<SocialLinks items={settings.socials}/></div><form className="contact-form" onSubmit={send}><Eyebrow n="KIRIM PESAN">HUBUNGI KAMI</Eyebrow><label>Nama<input name="name" autoComplete="name" required/></label><label>Email<input name="email" type="email" autoComplete="email" required/></label><label>Pesan<textarea name="message" rows="5" required/></label><label className="honeypot" aria-hidden="true">Website<input name="botcheck" tabIndex="-1"/></label><button className="button" disabled={busy}>{busy?'Mengirim…':'Kirim pesan'}</button><p role="status">{status}</p></form></section>{settings.mapsEmbedUrl&&<div className="container map-frame"><iframe title="Peta lokasi HIMATIKA" src={settings.mapsEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/></div>}</>}
function Public(){const data=useContent();const [event,setEvent]=useState(null);const location=useLocation();useEffect(()=>{window.scrollTo(0,0)},[location.pathname]);if(!data)return <Shell settings={fallbackSettings}><PageIntro n="MEMUAT" title="Memuat HIMATIKA…"/></Shell>;const onEvent=x=>setEvent(x);return <Shell settings={data.settings}><Routes><Route path="/" element={<Home data={data} onEvent={onEvent}/>}/><Route path="/profil" element={<ProfilePage data={data}/>}/><Route path="/profil/bidang/:slug" element={<DepartmentPage data={data}/>}/><Route path="/eksplorasi" element={<ExplorePage data={data}/>}/><Route path="/eksplorasi/ukb/:kode" element={<UkbPage data={data}/>}/><Route path="/acara" element={<EventPage data={data} onEvent={onEvent}/>}/><Route path="/acara/:slug" element={<EventDetail onEvent={onEvent}/>}/><Route path="/kontak" element={<ContactPage settings={data.settings}/>}/><Route path="*" element={<PageIntro n="404" title={<>Halaman tidak <i>ditemukan.</i></>}/>}/></Routes>{event&&<EventDialog event={event} onClose={()=>setEvent(null)}/>}</Shell>}
export default function App(){const location=useLocation();if(import.meta.env.DEV&&location.pathname==='/__local-diagnostics')return null;return location.pathname.startsWith('/admin')?<AdminApp/>:<Public/>}