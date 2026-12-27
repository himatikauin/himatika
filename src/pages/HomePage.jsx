import Image from '../components/Image'
import Eyebrow from '../components/Eyebrow'
import { RichText, plain } from '../lib/richText'
import { Link } from 'react-router-dom'
import EventCard from '../components/EventCard'
import ExploreCard from '../components/ExploreCard'

export default function Home({ data, onEvent }) {
  const s = data.settings,
    stats = data.homeStats || []
  return (
    <>
      <section className="hero" id="home">
        <Image
          src={
            s.heroImageUrl ||
            'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=2200&q=90'
          }
          alt="Kegiatan mahasiswa"
          className="hero-image"
        />
        <div className="container hero-copy">
          <Eyebrow n="HIMPUNAN MAHASISWA">PENDIDIKAN MATEMATIKA · EST. 1999</Eyebrow>
          <h1>
            {s.heroHeadline || 'Lebih dari Sekadar Angka,'}{' '}
            <p>
              <i>{s.heroSubheadline || 'Kami adalah Keluarga.'}</i>
            </p>
          </h1>
          <RichText
            text={
              s.heroDescription ||
              s.aboutText ||
              'Ruang mahasiswa Pendidikan Matematika untuk belajar, berkarya, dan mengabdi.'
            }
          />
          <div className="hero-actions">
            <Link className="button button-light" to="/acara">
              Lihat Kegiatan Kami
            </Link>
            <Link className="button hero-secondary" to="/profil">
              Kenali HIMATIKA
            </Link>
          </div>
        </div>
        <div className="hero-index">
          <span>HIMATIKA / BANDUNG</span>
          <span>SCROLL TO EXPLORE ↓</span>
        </div>
      </section>
      <section className="section container home-profile">
        <div className="section-label">
          <span>01 /</span> TENTANG KAMI
        </div>
        <div className="intro-photo">
          <Image
            src={
              s.profileImageUrl ||
              'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1800&q=85'
            }
            alt="Kebersamaan mahasiswa"
          />
          <span className="photo-caption">HIMATIKA — TUMBUH BERSAMA SEJAK 1999</span>
        </div>
        {stats.length > 0 && (
          <div className="stats-grid">
            {stats.map((x, i) => (
              <div className="stat" key={i}>
                <strong>{x.value}</strong>
                <span>{x.label}</span>
              </div>
            ))}
          </div>
        )}
        <div className="intro-grid">
          <div>
            <h2>
              Satu himpunan,
              <br /> banyak cerita,
              <br />
              <i>satu keluarga.</i>
            </h2>
            {s.orgChartUrl && (
              <figure className="cabinet-chart">
                <Image
                  src={s.orgChartUrl}
                  alt={`Struktur kabinet ${s.cabinetName || 'HIMATIKA'}`}
                />
                <figcaption>Struktur kabinet {s.cabinetName}</figcaption>
              </figure>
            )}
          </div>
          <div>
            <Eyebrow n="PROFIL">MENGENAL HIMATIKA</Eyebrow>
            <h2>
              Tempat ide <i>menjadi aksi.</i>
            </h2>
            <RichText
              text={
                s.aboutText ||
                s.historyText ||
                'Himpunan Mahasiswa Pendidikan Matematika UIN Sunan Gunung Djati Bandung.'
              }
            />
            <Link className="button home-profile-button" to="/profil">
              Kenali Kami
            </Link>
          </div>
        </div>
      </section>
      <section className="section section-muted">
        <div className="container">
          <div className="section-label">
            <span>02 /</span> RUANG PENGEMBANGAN
          </div>
          <div className="section-heading">
            <h2>
              Temukan ruang
              <br />
              <i>bertumbuh.</i>
            </h2>
            <Link className="text-action" to="/eksplorasi">
              Jelajahi UKB
            </Link>
          </div>
          <div className="ukb-grid">
            {data.ukb.map((x, i) => (
              <Link className="ukb-card" key={x.id} to={'/eksplorasi/ukb/' + x.code.toLowerCase()}>
                <span className="eyebrow">UKB // {String(i + 1).padStart(2, '0')}</span>
                <strong>{x.code}</strong>
                <h3>{x.name}</h3>
                <p>{plain(x.description) || 'Profil dan dokumentasi unit.'}</p>
                <span className="text-action">Kenali lebih dekat</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-label">
            <span>03 /</span> JEJAK PRESTASI & KONTRIBUSI
          </div>
          <div className="section-heading">
            <h2>
              Ruang untuk
              <br />
              <i>berdampak.</i>
            </h2>
            <Link className="text-action" to="/acara">
              Semua acara
            </Link>
          </div>
          <div className="card-grid">
            {data.events.slice(0, 4).map((e, i) => (
              <EventCard key={e.id} event={e} index={i} onOpen={onEvent} />
            ))}
          </div>
        </div>
      </section>
      <section className="section section-muted">
        <div className="container">
          <div className="section-label">
            <span>04 /</span> KANAL EKSPLORASI
          </div>
          <div className="section-heading">
            <h2>
              Temukan sisi
              <br />
              <i>lain HIMATIKA.</i>
            </h2>
            <Link className="text-action" to="/eksplorasi">
              Semua eksplorasi
            </Link>
          </div>
          <div className="card-grid">
            {data.explores.slice(0, 4).map((e, i) => (
              <ExploreCard key={e.id} item={e} index={i} />
            ))}
          </div>
        </div>
      </section>
      <section className="contact-band">
        <div className="container">
          <div className="section-label">
            <span>05 /</span> TERHUBUNG DENGAN KAMI
          </div>
          <h2>
            Ada gagasan untuk <i>dibagikan?</i>
          </h2>
          <Link className="button button-light" to="/kontak">
            Hubungi HIMATIKA
          </Link>
        </div>
      </section>
    </>
  )
}
