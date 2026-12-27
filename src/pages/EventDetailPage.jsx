import { useParams, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { fetchEventBySlug, canRegister, canVolunteer } from '../lib/himatikaApi'
import PageIntro from '../components/PageIntro'
import Image from '../components/Image'
import Eyebrow from '../components/Eyebrow'
import { RichText } from '../lib/richText'
import DetailList from '../components/DetailList'
import DetailText from '../components/DetailText'

export default function EventDetail({ onEvent }) {
  const { slug } = useParams()
  const [event, setEvent] = useState(null),
    [done, setDone] = useState(false)
  useEffect(() => {
    let live = true
    fetchEventBySlug(slug).then((x) => {
      if (live) {
        setEvent(x)
        setDone(true)
      }
    })
    return () => {
      live = false
    }
  }, [slug])
  if (!done) return <PageIntro n="MEMUAT" title="Memuat acara…" />
  if (!event)
    return (
      <PageIntro
        n="404"
        title={
          <>
            Acara tidak <i>ditemukan.</i>
          </>
        }
      />
    )
  const g =
    Boolean(event.eventDate) &&
    event.eventDate >=
      new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
  return (
    <article className="container detail-page">
      <Link className="text-action" to="/acara">
        ← Kembali ke acara
      </Link>
      <Image src={event.coverUrl} alt={`Poster ${event.title}`} className="detail-cover" />
      <Eyebrow n={g ? 'MENDATANG' : 'ARSIP'}>{event.category}</Eyebrow>
      <div className="event-title-row">
        {event.logoUrl && (
          <Image
            src={event.logoUrl}
            alt={`Logo ${event.title}`}
            className="identity-logo event-detail-logo"
          />
        )}
        <h1>{event.title}</h1>
      </div>
      {event.theme && <h2>{event.theme}</h2>}
      <p className="detail-meta">
        {event.dateLabel || event.eventDate} {event.eventTime && `· ${event.eventTime}`}{' '}
        {event.location && `· ${event.location}`}
      </p>
      <RichText className="detail-description" text={event.description} />
      {(canRegister(event) || canVolunteer(event)) && (
      <div className="actions detail-register">
        {canRegister(event) && (
          <a
            className="button"
            href={event.registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Daftar sebagai Peserta
          </a>
        )}
        {canVolunteer(event) && (
          <a className="button" href={event.volunteerUrl} target="_blank" rel="noopener noreferrer">
            Daftar sebagai Volunteer / Panitia
          </a>
        )}
        </div>
      )}
      <div className="actions">
        <button className="text-action" onClick={() => onEvent(event)}>
          Ringkasan acara
        </button>
      </div>
      {event.objectives?.length > 0 && <DetailList title="Tujuan" items={event.objectives} />}
      {event.participants && <DetailText title="Peserta" text={event.participants} />}
      {event.highlights?.length > 0 && <DetailList title="Sorotan" items={event.highlights} />}
      {event.contact && <DetailText title="Kontak" text={event.contact} />}
      {(event.gallery || []).length > 0 && (
        <div className="gallery">
          {event.gallery.map((x) => (
            <Image key={x} src={x} alt={`Dokumentasi ${event.title}`} />
          ))}
        </div>
      )}
      {event.aftermovieUrl && (
        <a
          className="text-action"
          href={event.aftermovieUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Tonton aftermovie
        </a>
      )}
    </article>
  )
}
