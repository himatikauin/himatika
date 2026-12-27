import { useState } from 'react'
import { EXPLORE_PAGE_SIZE, exploreCategories, filterExplores } from '../lib/himatikaApi'
import PageIntro from '../components/PageIntro'
import ExploreCard from '../components/ExploreCard'
import Empty from '../components/Empty'
import Eyebrow from '../components/Eyebrow'
import { Link } from 'react-router-dom'
import { plain } from '../lib/richText'

export default function ExplorePage({ data }) {
  const [cat, setCat] = useState('all'),
    [query, setQuery] = useState(''),
    [limit, setLimit] = useState(EXPLORE_PAGE_SIZE),
    [loadingMore, setLoadingMore] = useState(false)
  const cats = exploreCategories(data.explores)
  const items = filterExplores(data.explores, { category: cat, query })
  function reset() {
    setCat('all')
    setQuery('')
    setLimit(EXPLORE_PAGE_SIZE)
  }
  function loadMore() {
    setLoadingMore(true)
    window.setTimeout(() => {
      setLimit((v) => v + EXPLORE_PAGE_SIZE)
      setLoadingMore(false)
    }, 180)
  }
  return (
    <>
      <PageIntro
        n="01"
        title={
          <>
            Eksplorasi <i>gagasan.</i>
          </>
        }
        text="Karya, percakapan, dan dokumentasi dari keluarga HIMATIKA."
      />
      <section className="container section">
        <div className="explore-tools">
          <label className="search-label">
            Cari konten
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setLimit(EXPLORE_PAGE_SIZE)
              }}
              type="search"
              placeholder="Judul atau kategori…"
            />
          </label>
          <span className="explore-count" aria-live="polite">
            Menampilkan {Math.min(items.length, limit)} dari {items.length} konten
          </span>
        </div>
        <div className="chips" aria-label="Filter kategori">
          <button
            aria-pressed={cat === 'all'}
            className={cat === 'all' ? 'selected' : ''}
            onClick={() => setCat('all')}
          >
            Semua
          </button>
          {cats.map((c) => (
            <button
              aria-pressed={cat === c.key}
              className={cat === c.key ? 'selected' : ''}
              key={c.key}
              onClick={() => setCat(c.key)}
            >
              {c.label}
            </button>
          ))}
          {(cat !== 'all' || query) && (
            <button className="clear-filter" onClick={reset}>
              Hapus filter ×
            </button>
          )}
        </div>
        {items.length ? (
          <div className="card-grid">
            {items.slice(0, limit).map((item, i) => (
              <ExploreCard key={item.id} item={item} index={i} />
            ))}
          </div>
        ) : (
          <Empty>Tidak ada konten yang cocok. Coba kata kunci atau kategori lain.</Empty>
        )}
        {items.length > limit && (
          <button className="button load-more" disabled={loadingMore} onClick={loadMore}>
            {loadingMore ? 'Memuat konten…' : 'Muat lebih banyak'}
          </button>
        )}
      </section>
      <section className="section section-muted">
        <div className="container">
          <Eyebrow n="02">RUANG PENGEMBANGAN</Eyebrow>
          <div className="section-heading">
            <h2>
              Temukan ruang <i>bertumbuh.</i>
            </h2>
            <p>Lebih dekat dengan komunitas dan ruang pengembangan di HIMATIKA.</p>
          </div>
          <div className="ukb-grid">
            {data.ukb.map((x, i) => (
              <Link className="ukb-card" key={x.id} to={`/eksplorasi/ukb/${x.code.toLowerCase()}`}>
                <span className="eyebrow">UKB // {String(i + 1).padStart(2, '0')}</span>
                <strong>{x.code}</strong>
                <h3>{x.name}</h3>
                <p>
                  {plain(x.description) ||
                    'Profil dan dokumentasi unit akan ditampilkan setelah data tersedia.'}
                </p>
                <span className="text-action">Kenali lebih dekat</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
