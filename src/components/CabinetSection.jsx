import Image from './Image'
import Eyebrow from './Eyebrow'
import { RichText } from '../lib/richText'

export default function CabinetSection({ settings: s }) {
  const philosophy = s.cabinetPhilosophy || []
  const history = s.cabinetHistory || []
  if (!s.cabinetName && !s.cabinetLogoUrl && !s.cabinetDescription && !philosophy.length) return null
  const name = s.cabinetName || 'HIMATIKA'
  return (
    <section className="container section cabinet-section">
      <Eyebrow n="KABINET">{s.cabinetPeriod || 'IDENTITAS'}</Eyebrow>
      <h2>{/^kabinet\b/i.test(name) ? name : `Kabinet ${name}`}</h2>
      {s.cabinetLogoUrl && <Image src={s.cabinetLogoUrl} alt={`Logo ${name}`} className="cabinet-main-logo" />}
      {philosophy.length > 0 && (
        <>
          <h3>Filosofi Logo</h3>
          <div className="philosophy-grid">
            {philosophy.map((item, i) => (
              <article key={i}>
                {item.imageUrl && <Image src={item.imageUrl} alt={item.title || 'Unsur logo'} />}
                <div>
                  {item.title && <h4>{item.title}</h4>}
                  <RichText text={item.text} />
                </div>
              </article>
            ))}
          </div>
        </>
      )}
      <RichText className="cabinet-description" text={s.cabinetDescription} />
      {history.length > 0 && (
        <>
          <h3>Kabinet Sebelumnya</h3>
          <ul className="cabinet-history">
            {history.map((item, i) => (
              <li key={i}>
                <span>{item.imageUrl && <Image src={item.imageUrl} alt={`Logo ${item.title || 'kabinet'}`} />}</span>
                {item.title}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
