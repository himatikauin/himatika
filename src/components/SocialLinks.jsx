import { socials as socialIcons } from '../data/socials'

export default function SocialLinks({ items }) {
  const links = items?.length
    ? items
    : socialIcons.map((s) => ({ platform: s.name.toLowerCase(), label: s.name, url: s.url }))
  return (
    <div className="social-links">
      {links.map((s) => {
        const match = socialIcons.find(
          (x) => x.name.toLowerCase() === (s.platform || s.name || '').toLowerCase(),
        )
        const Icon = match?.icon
        return (
          <a key={`${s.url}-${s.label}`} href={s.url} target="_blank" rel="noopener noreferrer">
            {Icon && <Icon className="social-icon" />}
            {s.label || s.name || match?.name}
          </a>
        )
      })}
    </div>
  )
}
