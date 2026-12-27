import { useState } from 'react'
import PageIntro from '../components/PageIntro'
import Eyebrow from '../components/Eyebrow'
import SocialLinks from '../components/SocialLinks'

export default function ContactPage({ settings }) {
  const [status, setStatus] = useState(''),
    [busy, setBusy] = useState(false)
  async function send(e) {
    e.preventDefault()
    const formEl = e.currentTarget
    setBusy(true)
    setStatus('')
    try {
      const key = import.meta.env.VITE_WEB3FORMS_KEY || 'f029b709-11be-4b68-8e90-c02914b101c1'
      if (!key)
        throw new Error('Form kontak sedang tidak tersedia. Silakan hubungi melalui media sosial.')
      const form = new FormData(formEl)
      form.append('access_key', key)
      form.append('subject', 'Pesan dari website HIMATIKA')
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: form,
      })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.message || 'Pesan gagal dikirim.')
      formEl.reset()
      setStatus('Pesan berhasil dikirim. Terima kasih!')
    } catch (error) {
      setStatus(error.message || 'Layanan sedang mengalami kendala.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <PageIntro
        n="01"
        title={
          <>
            Mari <i>terhubung.</i>
          </>
        }
        text={settings.contactIntro}
      />
      <section className="container link-tree" aria-label="Tautan HIMATIKA">
        <SocialLinks items={settings.socials} />
      </section>
      <section className="container section contact-layout">
        <div>
          <Eyebrow n="KUNJUNGI">SEKRETARIAT</Eyebrow>
          <p>{settings.contactAddress || 'Informasi alamat belum tersedia.'}</p>
          {settings.contactWhatsapp && (
            <p>
              <a
                href={`https://wa.me/${settings.contactWhatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp · {settings.contactWhatsapp}
              </a>
            </p>
          )}
          {settings.contactEmail && (
            <p>
              <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
            </p>
          )}
        </div>
        <form className="contact-form" onSubmit={send}>
          <Eyebrow n="KIRIM PESAN">HUBUNGI KAMI</Eyebrow>
          <label>
            Nama
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            Pesan
            <textarea name="message" rows="5" required />
          </label>
          <label className="honeypot" aria-hidden="true">
            Website
            <input name="botcheck" tabIndex="-1" />
          </label>
          <button className="button" disabled={busy}>
            {busy ? 'Mengirim…' : 'Kirim pesan'}
          </button>
          <p role="status">{status}</p>
        </form>
      </section>
      {settings.mapsEmbedUrl && (
        <div className="container map-frame">
          <iframe
            title="Peta lokasi HIMATIKA"
            src={settings.mapsEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      )}
    </>
  )
}
