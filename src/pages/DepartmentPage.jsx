import { useParams, Link } from 'react-router-dom'
import { buildProfile } from '../lib/himatikaApi'
import PageIntro from '../components/PageIntro'
import Image from '../components/Image'
import Eyebrow from '../components/Eyebrow'
import Empty from '../components/Empty'
import { inline, RichText } from '../lib/richText'

export default function DepartmentPage({ data }) {
  const { slug } = useParams()
  const profile = buildProfile(
    data.departments,
    data.members,
    data.programs,
    data.settings.cabinetPeriod,
  )
  const dept = [profile.dph, ...profile.bidang].find((d) => d?.slug === slug)
  if (!dept)
    return (
      <PageIntro
        n="404"
        title={
          <>
            Bidang tidak <i>ditemukan.</i>
          </>
        }
      />
    )
  return (
    <>
      <PageIntro
        n={dept.kind === 'dph' ? 'DPH' : 'BIDANG'}
        title={
          <>
            {dept.name} <i>HIMATIKA.</i>
          </>
        }
        text={dept.description}
      />
      <section className="container section department-profile">
        <div className={`department-layout${dept.photoUrl ? '' : ' department-layout--no-photo'}`}>
          {dept.photoUrl && (
            <figure className="department-group-photo">
              <Image
                key={dept.photoUrl}
                src={dept.photoUrl}
                alt={`Foto grup ${dept.name}`}
                className="department-group-image"
              />
              {dept.logoUrl && (
                <Image src={dept.logoUrl} alt="" className="department-photo-logo" />
              )}
              <figcaption>Foto grup · {dept.name}</figcaption>
            </figure>
          )}
          <div className="department-side">
            <section className="department-members-section">
              <div className="department-members-heading">
                {dept.logoUrl && (
                  <Image
                    src={dept.logoUrl}
                    alt={`Logo ${dept.name}`}
                    className="identity-logo department-detail-logo"
                  />
                )}
                <div>
                  <Eyebrow n="Pengurus bidang">
                    {data.settings.cabinetPeriod || 'PERIODE AKTIF'}
                  </Eyebrow>
                  <h2>
                    Pengurus <i>bidang.</i>
                  </h2>
                </div>
              </div>
              {dept.members.length ? (
                <div className="department-members">
                  {dept.members.map((x) => (
                    <article className="department-member" key={x.id}>
                      {x.photoUrl ? (
                        <Image
                          key={x.photoUrl}
                          src={x.photoUrl}
                          alt={`Foto ${x.name}`}
                          className="department-member-photo"
                        />
                      ) : (
                        <div className="department-member-initial" aria-hidden="true">
                          {x.name?.trim().charAt(0) || 'Σ'}
                        </div>
                      )}
                      <div>
                        <h3>{x.name}</h3>
                        <p>{x.position || 'Pengurus'}</p>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <Empty>Daftar pengurus belum tersedia.</Empty>
              )}
            </section>
          </div>
        </div>
        <section className="department-responsibilities">
          <p className="eyebrow">Tugas dan Wewenang Bidang</p>
          {dept.responsibilities.length ? (
            <ul>
              {dept.responsibilities.map((x, i) => (
                <li key={i}>{inline(x)}</li>
              ))}
            </ul>
          ) : (
            <Empty>Informasi tugas dan wewenang belum tersedia.</Empty>
          )}
        </section>
        {data.ukb.some((u) => u.departmentId === dept.id) && (
          <section className="department-ukb">
            <Eyebrow n="UKB">YANG DIKELOLA</Eyebrow>
            <div>
              {data.ukb
                .filter((u) => u.departmentId === dept.id)
                .map((u) => (
                  <Link className="ukb-chip" key={u.id} to={`/eksplorasi/ukb/${u.code.toLowerCase()}`}>
                    {u.name}
                  </Link>
                ))}
            </div>
          </section>
        )}
        <section className="department-programs">
          <Eyebrow n="PROGRAM KERJA">PROGRAM // {dept.programs.length}</Eyebrow>
          {dept.programs.length ? (
            dept.programs.map((x, i) => (
              <details className="program-detail" key={x.id}>
                <summary>
                  <span>
                    {String(i + 1).padStart(2, '0')} / {x.title}
                  </span>
                  <b>
                    {x.status === 'done'
                      ? 'Terlaksana'
                      : x.status === 'ongoing'
                        ? 'Berjalan'
                        : 'Direncanakan'}
                  </b>
                </summary>
                <RichText text={x.description} />
                {x.achievement && (
                  <div>
                    <b>Ketercapaian:</b>
                    <RichText text={x.achievement} />
                  </div>
                )}
                {x.gallery?.map((url) => (
                  <Image
                    key={url}
                    src={url}
                    alt={`Dokumentasi ${x.title}`}
                    className="program-image"
                  />
                ))}
                {data.ukb
                  .filter((u) => u.id === x.ukbId)
                  .map((u) => (
                    <Link className="ukb-chip" key={u.id} to={`/eksplorasi/ukb/${u.code.toLowerCase()}`}>
                      UKB: {u.name}
                    </Link>
                  ))}
                {x.eventId && (
                  <Link className="text-action" to="/acara">
                    Lihat acara terkait
                  </Link>
                )}
              </details>
            ))
          ) : (
            <Empty>Program kerja belum tersedia.</Empty>
          )}
        </section>
      </section>
    </>
  )
}
