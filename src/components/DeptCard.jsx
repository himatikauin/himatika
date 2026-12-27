import { Link } from 'react-router-dom'
import Image from './Image'
import { plain } from '../lib/richText'

export default function DeptCard({ department, index }) {
  return (
    <Link className="dept-card clickable-card" to={`/profil/bidang/${department.slug}`}>
      <div className="dept-symbol card-thumbnail">
        {department.thumbnailUrl || department.photoUrl ? (
          <>
            <Image
              src={department.thumbnailUrl || department.photoUrl}
              alt={`Foto grup ${department.name}`}
              className="card-thumbnail-image"
            />
            <span className="card-thumbnail-overlay" aria-hidden="true" />
            {department.logoUrl && (
              <Image
                src={department.logoUrl}
                alt={`Logo ${department.name}`}
                className="department-thumbnail-logo"
              />
            )}
          </>
        ) : department.logoUrl ? (
          <Image
            src={department.logoUrl}
            alt={`Logo ${department.name}`}
            className="department-logo-fallback"
          />
        ) : (
          <span>Σ</span>
        )}
      </div>
      <div className="dept-meta">
        <p className="eyebrow">
          {department.kind === 'dph' ? 'DPH' : 'BIDANG'} // {String(index).padStart(2, '0')}
        </p>
        <span className="dept-badge">{department.members.length} Pengurus</span>
      </div>
      <h3>{department.name}</h3>
      <p className="dept-description">{plain(department.description) || 'Profil bidang belum ditambahkan.'}</p>
      <span className="text-action">Kenali bidang</span>
    </Link>
  )
}
