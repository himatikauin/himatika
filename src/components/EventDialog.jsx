import { useEffect } from 'react'
import Image from './Image'
import Eyebrow from './Eyebrow'
import { RichText } from '../lib/richText'
import { canRegister, canVolunteer } from '../lib/himatikaApi'
import { Link } from 'react-router-dom'

export default function EventDialog({ event, onClose }) {
  useEffect(() => {
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const previous = document.activeElement
    const dialog = document.getElementById('event-summary-dialog')
    const close = dialog?.querySelector('.dialog-close')
    close?.focus()
    const key = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
      if (e.key === 'Tab' && dialog) {
        const items = [...dialog.querySelectorAll('a[href],button:not([disabled]),[tabindex="0"]')]
        const first = items[0],
          last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last?.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first?.focus()
        }
      }
    }
    window.addEventListener('keydown', key)
    return () => {
      document.body.style.overflow = old
      window.removeEventListener('keydown', key)
      previous?.focus?.()
    }
  }, [onClose])
  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section
        id="event-summary-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="dialog event-summary-dialog"
      >
        <button
          type="button"
          className="dialog-close"
          aria-label="Tutup ringkasan acara"
          onClick={onClose}
        >
          ×
        </button>
        <Image src={event.coverUrl} alt={`Dokumentasi ${event.title}`} className="dialog-image" />
        <div className="dialog-copy">
          <Eyebrow n="ACARA">{event.category || 'HIMATIKA'}</Eyebrow>
          <div className="event-summary-heading">
            {event.logoUrl && (
              <Image
                src={event.logoUrl}
                alt={`Logo ${event.title}`}
                className="identity-logo event-detail-logo"
              />
            )}
            <h2 id="dialog-title">{event.title}</h2>
          </div>
          <div className="event-summary-theme">{event.theme && <p>{event.theme}</p>}</div>
          <p className="event-summary-date">
            {event.dateLabel || event.eventDate || 'Tanggal akan diumumkan'}
            {event.location ? ` · ${event.location}` : ''}
          </p>
          <div className="event-summary-description" tabIndex={0} aria-label="Deskripsi acara">
            <RichText text={event.description || 'Deskripsi acara belum tersedia.'} />
          </div>
          <div className="actions event-summary-actions">
            {canRegister(event) && (
              <a
                className="button"
                target="_blank"
                rel="noopener noreferrer"
                href={event.registrationUrl}
              >
                Daftar sebagai Peserta
              </a>
            )}
            {canVolunteer(event) && (
              <a
                className="button"
                target="_blank"
                rel="noopener noreferrer"
                href={event.volunteerUrl}
              >
                Daftar Volunteer / Panitia
              </a>
            )}
            <Link className="text-action" to={`/acara/${event.slug}`} onClick={onClose}>
              Lihat selengkapnya
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
