import { useState, useEffect } from 'react'
import { useLocation, Link } from 'react-router-dom'
import menu from '../data/menu'

export default function Header() {
  const [open, setOpen] = useState(false),
    [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  useEffect(() => setOpen(false), [location.pathname])
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  useEffect(() => {
    if (!open) return
    const key = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open])
  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <Link className="wordmark" to="/" aria-label="HIMATIKA, beranda">
        <img
          src="https://ik.imagekit.io/sp33ajhm6/assets/brand/logo_himatika_round.webp?updatedAt=1797805200289"
          alt="Logo resmi HIMATIKA"
          width="44"
          height="44"
        />
      </Link>
      <nav className="desktop-nav" aria-label="Navigasi utama">
        {menu.map(([label, url]) => (
          <Link key={url} aria-current={location.pathname === url ? 'page' : undefined} to={url}>
            {label}
          </Link>
        ))}
      </nav>
      <Link className="button header-cta" to="/kontak">
        Hubungi
      </Link>
      <button
        className="menu-toggle"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? 'TUTUP ×' : 'MENU ☰'}
      </button>
      {open && (
        <nav id="mobile-menu" className="mobile-nav" aria-label="Navigasi utama">
          {menu.map(([label, url]) => (
            <Link key={url} aria-current={location.pathname === url ? 'page' : undefined} to={url}>
              {label}
            </Link>
          ))}
          <Link className="button" to="/kontak">
            Hubungi
          </Link>
        </nav>
      )}
    </header>
  )
}
