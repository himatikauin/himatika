import Image from './Image'

export default function ExploreCard({ item, index }) {
  return (
    <a
      className="editorial-card clickable-card"
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
    >
      <div className="card-image-button">
        <Image src={item.thumbnailUrl} alt={item.title} />
      </div>
      <div className="card-content">
        <p className="eyebrow">
          EXPLORE // {String(index + 1).padStart(2, '0')}{' '}
          <span className="tag">{item.tag || 'HIMATIKA'}</span>
        </p>
        <h3>{item.title}</h3>
        <p>{item.timeLabel}</p>
        <span className="text-action">Buka konten</span>
      </div>
    </a>
  )
}
