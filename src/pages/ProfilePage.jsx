import { buildProfile } from '../lib/himatikaApi'
import PageIntro from '../components/PageIntro'
import Eyebrow from '../components/Eyebrow'
import { RichText, inline } from '../lib/richText'
import Image from '../components/Image'
import DeptCard from '../components/DeptCard'

export default function ProfilePage({ data }) {
  const s = data.settings,
    p = buildProfile(data.departments, data.members, data.programs, s.cabinetPeriod)
  return (
    <>
      <PageIntro
        n="01"
        title={
          <>
            Mengenal <i>HIMATIKA.</i>
          </>
        }
        text={s.aboutText || s.historyText}
      />
      <section className="container section" id="mengenal">
        <div className="profile-columns">
          <div>
            <Eyebrow n="SEJARAH">SEJAK 2 DESEMBER 1999</Eyebrow>
            <h2>
              Berakar dalam <i>kebersamaan.</i>
            </h2>
            <RichText
              text={
                s.historyText ||
                'HIMATIKA menjadi ruang belajar, berkarya, dan mengabdi bagi mahasiswa Pendidikan Matematika.'
              }
            />
            {s.profileImageUrl && (
              <figure className="profile-cabinet-photo">
                <Image src={s.profileImageUrl} alt="Foto kabinet HIMATIKA" />
              </figure>
            )}
            {(s.cabinetLogoUrl || s.cabinetDescription) && (
              <div className="cabinet-identity">
                {s.cabinetLogoUrl && (
                  <Image
                    src={s.cabinetLogoUrl}
                    alt={`Logo kabinet ${s.cabinetName || 'HIMATIKA'}`}
                    className="cabinet-logo"
                  />
                )}
                <div>
                  <h3>{s.cabinetName}</h3>
                  <RichText text={s.cabinetDescription} />
                </div>
              </div>
            )}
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
            <Eyebrow n="ARAH GERAK">VISI & MISI</Eyebrow>
            <h2>{inline(s.vision || 'Tumbuh bersama melalui pendidikan dan pengabdian.')}</h2>
            <ol>
              {(s.missions || []).map((m) => (
                <li key={m}>{inline(m)}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <section className="section section-muted" id="bidang">
        <div className="container">
          <Eyebrow n="02">MEET THE PEOPLE</Eyebrow>
          <h2>
            Kenali setiap <i>bidang.</i>
          </h2>
          <div className="people-grid">
            {p.dph && <DeptCard department={p.dph} index={0} />}
            {p.bidang.map((d, i) => (
              <DeptCard key={d.id} department={d} index={i + 1} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
