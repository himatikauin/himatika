import { Link } from 'react-router-dom'
import { useParams } from 'react-router-dom'
import PageIntro from '../components/PageIntro'
import Image from '../components/Image'
import Empty from '../components/Empty'

export default function UkbPage({ data }) {
  const { kode } = useParams()
  const item = data.ukb.find((x) => x.code.toLowerCase() === kode.toLowerCase())
  if (!item)
    return (
      <PageIntro
        n="404"
        title={
          <>
            Unit tidak <i>ditemukan.</i>
          </>
        }
      />
    )
  const manager = data.departments.find((d) => d.id === item.departmentId)
  return (
    <>
      <PageIntro
        n="UKB"
        title={
          <>
            {item.name} <i>HIMATIKA.</i>
          </>
        }
        text={item.description}
      />
      <section className="container section">
        {manager && (
          <p className="ukb-manager">
            Dikelola oleh <Link to={`/profil/bidang/${manager.slug}`}>{manager.name}</Link>
          </p>
        )}
        <Image src={item.coverUrl} alt={`Sampul ${item.name}`} className="detail-cover" />
        {item.gallery?.length ? (
          <div className="gallery">
            {item.gallery.map((x) => (
              <Image key={x} src={x} alt={`Dokumentasi ${item.name}`} />
            ))}
          </div>
        ) : (
          <Empty>Dokumentasi unit belum tersedia.</Empty>
        )}
      </section>
    </>
  )
}
