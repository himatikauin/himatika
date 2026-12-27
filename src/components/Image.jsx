import { useState } from 'react'

export default function Image({ src, alt = '', className = '' }) {
  const [failed, setFailed] = useState(false)
  const isHero = className.split(' ').includes('hero-image')
  const isMember = className.split(' ').includes('department-member-photo')
  const width = isHero
    ? 2560
    : isMember
      ? 600
      : className.split(' ').includes('department-group-image')
        ? 1080
        : 1200
  const url = src?.includes('ik.imagekit.io')
    ? `${src}${src.includes('?') ? '&' : '?'}tr=w-${width},q-90,f-auto`
    : src
  return src && !failed ? (
    <img
      className={className}
      src={url}
      alt={alt}
      loading={isHero ? 'eager' : 'lazy'}
      fetchPriority={isHero ? 'high' : 'auto'}
      onError={() => setFailed(true)}
    />
  ) : (
    <div
      className={`image-placeholder ${className}`}
      aria-label={alt || 'Ilustrasi simbol matematika'}
    >
      <span>Σ</span>
      <span>π</span>
      <span>∞</span>
    </div>
  )
}
