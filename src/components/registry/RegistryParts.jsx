import {
  ArrowUpRight,
  AudioLines,
  BadgeCheck,
  Coffee,
  ImagePlus,
  MountainSnow,
  Star,
} from 'lucide-react'
import { Link } from 'react-router-dom'

export function BotanicalMotif({ width = 50 }) {
  return (
    <svg
      aria-hidden="true"
      width={width}
      viewBox="0 0 88 44"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M44 42C42 27 43 14 44 1M44 27C33 23 34 11 44 1C52 12 54 22 44 27ZM44 42C37 27 24 19 14 11M34 27C20 28 16 19 14 11 27 11 34 18 34 27ZM44 42C30 33 19 35 2 28 6 35 17 41 28 36" />
      <path d="M44 42C51 27 64 19 74 11M54 27C68 28 72 19 74 11 61 11 54 18 54 27ZM44 42C58 33 69 35 86 28 82 35 71 41 60 36" />
    </svg>
  )
}

export function SwipeUnderline({ children }) {
  return (
    <span className="reg-swipe">
      {children}
      <svg aria-hidden="true" viewBox="0 0 220 20" preserveAspectRatio="none">
        <path
          d="M1 16.7C21 6 144 -3.4 207 4.4c6.2.8 10.6 2 12.3 3.7.35.4-.3.7-.8.62C163 .95 50.2 11.8 1.7 18.3.25 18.52-.53 17.5 1 16.7Z"
          fill="#ffc31a"
        />
      </svg>
    </span>
  )
}

export function VerifiedBadge({ size = 22 }) {
  return (
    <span
      className="reg-verified-icon"
      role="img"
      aria-label="Verified brand"
      title="Verified brand"
    >
      <BadgeCheck size={size} strokeWidth={1.8} className="reg-verified-svg" />
    </span>
  )
}

export function StarRow({ size = 17, count = 5 }) {
  return (
    <span className="reg-row reg-stars" role="img" aria-label={`${count} out of 5`}>
      {Array.from({ length: count }, (_, idx) => (
        <Star key={idx} size={size} strokeWidth={1.5} className="reg-star-svg" />
      ))}
    </span>
  )
}

export function BrandMark({ brand, size = 64 }) {
  const m = Number.isInteger(brand?.mark) ? brand.mark : null
  const cls = m !== null ? `reg-mark-${m}` : 'reg-mark-custom'

  let inner
  if (brand?.logo) {
    inner = <img src={brand.logo} alt="" />
  } else if (m === 0) {
    inner = (
      <>
        <span className="reg-kmark">K</span>
        <BotanicalMotif width={size * 0.23} />
      </>
    )
  } else if (m === 1) {
    inner = <span className="reg-n-logo">N.</span>
  } else if (m === 2) {
    inner = (
      <svg
        aria-hidden="true"
        viewBox="0 0 34 40"
        width="52%"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      >
        <path d="M10 5h14M12 6c3 10-9 12-8 21 0 6 5 10 13 10s13-4 13-10c1-9-11-11-8-21M7 20h20M5 25h24M6 30h22" />
      </svg>
    )
  } else if (m === 3) {
    inner = <span className="reg-t-logo">T&amp;F</span>
  } else if (m === 4) {
    inner = <MountainSnow size={size * 0.56} strokeWidth={2.1} aria-hidden="true" />
  } else if (m === 5) {
    inner = <AudioLines size={size * 0.58} strokeWidth={2.5} aria-hidden="true" />
  } else if (m === 6) {
    inner = <Coffee size={size * 0.5} strokeWidth={2} aria-hidden="true" />
  } else if (m === 7) {
    inner = <span className="reg-m-logo">M.</span>
  } else if (m === 8) {
    inner = <span className="reg-z-logo">zest</span>
  } else {
    inner = (
      <span className="reg-initial-logo">
        {(brand?.name || 'B').trim().charAt(0).toUpperCase()}
      </span>
    )
  }

  return (
    <div
      className={`reg-avatar ${cls}`}
      aria-hidden="true"
      style={{ '--size': `${size}px` }}
    >
      {inner}
    </div>
  )
}

export function BrandCover({ brand, editable = false }) {
  const isSecondary = brand?.sample && brand?.mark !== 0
  return (
    <div className={`reg-cover ${isSecondary ? 'reg-secondary-cover' : ''}`}>
      {brand?.cover ? (
        <img src={brand.cover} alt="" />
      ) : editable ? (
        <div className="reg-cover-placeholder">
          <ImagePlus size={32} aria-hidden="true" />
          <span>Add a cover image</span>
        </div>
      ) : (
        <div className="reg-default-cover" aria-hidden="true">
          <span>{brand?.name || 'Your brand'}</span>
        </div>
      )}
      {brand?.coverText && brand?.cover === '/registry/images/cover.webp' && (
        <div className="reg-cover-name">
          <BotanicalMotif width={72} />
          <div>Kalyan</div>
          <span>BOTANICALS</span>
        </div>
      )}
    </div>
  )
}

export function InstagramIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  )
}

export function LinkedinIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  )
}

export function RegistryCreateBanner() {
  return (
    <section className="reg-create-banner reg-row">
      <img src="/registry/images/start.webp" alt="" />
      <div>
        <h2>Give your brand a page of its own.</h2>
        <p>Bring your story, products and contact details together in one link.</p>
      </div>
      <svg className="reg-draw" aria-hidden="true" viewBox="0 0 145 52" fill="none">
        <path
          d="M4 29c27-25 66-18 57 3.5C52.4 52.8 33 31.4 60 20c25-10.6 53.5-5.3 76.4 10.8m-8.7-15.9 11 17.3-21 2"
          stroke="#202126"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <Link to="/registry/create" className="reg-btn reg-primary">
        Create brand page <ArrowUpRight size={20} strokeWidth={2.4} aria-hidden="true" />
      </Link>
    </section>
  )
}
