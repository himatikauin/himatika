import { useState } from 'react'
import { groupEvents } from '../lib/himatikaApi'
import PageIntro from '../components/PageIntro'
import EventCard from '../components/EventCard'
import Empty from '../components/Empty'

export default function EventPage({ data, onEvent }) {
  const [tab, setTab] = useState('upcoming')
  const groups = groupEvents(data.events)
  const list = groups[tab]
  return (
    <>
      <PageIntro
        n="01"
        title={
          <>
            Kegiatan dalam <i>gerak.</i>
          </>
        }
        text="Temui kami di ruang belajar, kolaborasi, dan pengabdian."
      />
      <section className="container section">
        <div className="chips">
          <button
            className={tab === 'upcoming' ? 'selected' : ''}
            onClick={() => setTab('upcoming')}
          >
            Mendatang · {groups.upcoming.length}
          </button>
          <button
            className={tab === 'documentation' ? 'selected' : ''}
            onClick={() => setTab('documentation')}
          >
            Dokumentasi · {groups.documentation.length}
          </button>
        </div>
        {list.length ? (
          <div className="card-grid">
            {list.map((e, i) => (
              <EventCard key={e.id} event={e} index={i} onOpen={onEvent} />
            ))}
          </div>
        ) : (
          <Empty>
            {tab === 'upcoming'
              ? 'Belum ada acara mendatang.'
              : 'Dokumentasi acara belum tersedia.'}
          </Empty>
        )}
      </section>
    </>
  )
}
