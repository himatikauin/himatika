import SocialLinks from './SocialLinks'

export default function Footer({ settings }) {
  return (
    <footer className="footer">
      <div className="page-container footer-grid">
        <div>
          <p className="eyebrow">HIMATIKA // UIN SGD BANDUNG</p>
          <h2>
            Belajar. Berkarya.
            <br />
            <i>Mengabdi.</i>
          </h2>
        </div>
        <div>
          <p>{settings?.contactAddress || 'Himpunan Mahasiswa Pendidikan Matematika'}</p>
          <SocialLinks items={settings?.socials?.filter((s) =>
            ['instagram', 'youtube', 'tiktok'].includes(s.platform),
          )} />
          <p className="muted">
            © {new Date().getFullYear()} HIMATIKA UIN Sunan Gunung Djati Bandung
          </p>
        </div>
      </div>
    </footer>
  )
}
