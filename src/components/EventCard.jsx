import Image from './Image'
import { plain } from '../lib/richText'

export default function EventCard({ event, index, onOpen }) {
  const upcoming =
    Boolean(event.eventDate) &&
    event.eventDate >=
      new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
  return (
    <button
      type="button"
      className="editorial-card clickable-card event-summary-card"
      onClick={() => onOpen(event)}
    >
      <div className="card-image-button event-thumbnail card-thumbnail">
        <Image
          src={event.coverUrl}
          alt={`Dokumentasi ${event.title}`}
          className="card-thumbnail-image"
        />
        <span className="card-thumbnail-overlay" aria-hidden="true" />
        {event.logoUrl && (
          <Image src={event.logoUrl} alt={`Logo ${event.title}`} className="event-thumbnail-logo" />
        )}
      </div>
      <div className="card-content">
        <p className="eyebrow">
          Kegiatan // {String(index + 1).padStart(2, '0')}{' '}
          <span className="tag">{event.category || 'Acara'}</span>
        </p>
        <span className={`badge ${upcoming ? 'upcoming' : 'archive'}`}>
          {upcoming ? 'MENDATANG' : 'ARSIP'}
        </span>
        <h3>{event.title}</h3>
        <p>{plain(event.theme || event.description)}</p>
        <span className="text-action">Lihat ringkasan</span>
      </div>
    </button>
  )
}
