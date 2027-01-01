import { ArrowLeft, ArrowRight, BadgeCheck, Rocket, Sparkles } from 'lucide-react'
import { useState } from 'react'

const STORIES = [
  {
    label: 'Daily drops',
    Icon: Sparkles,
    line1: 'Discover India’s',
    line2: 'next big ',
    accent: 'brands.',
    subtitle: '20 new brands go live every day. You get 60 days to shop each drop.',
    pic: '/accounts/box.webp',
  },
  {
    label: 'For founders',
    Icon: Rocket,
    line1: 'Your brand,',
    line2: 'ready to ',
    accent: 'launch.',
    subtitle: 'Showcase your products, bid for a daily spot and manage orders in your brand portal.',
    pic: '/accounts/shop.webp',
  },
  {
    label: 'Brand Registry',
    Icon: BadgeCheck,
    line1: 'Meet makers',
    line2: 'behind the ',
    accent: 'drops.',
    subtitle: 'Explore brand stories, save your favourites and connect directly with founders.',
    pic: '/accounts/registry.webp',
  },
]

export function AuthShowcasePanel({ initialSlide = 0 }) {
  const [slide, setSlide] = useState(initialSlide)
  const s = STORIES[slide] || STORIES[0]
  const Icon = s.Icon

  const go = (delta) => setSlide((prev) => (prev + delta + STORIES.length) % STORIES.length)

  return (
    <aside className="ea-panel" data-slide={slide} aria-label="EarlyStage highlights">
      <div className="ea-story" aria-live="polite" aria-atomic="true">
        <div className="ea-eyebrow">
          <Icon size={15} strokeWidth={2} aria-hidden="true" />
          <span>{s.label}</span>
        </div>
        <h2>
          {s.line1}
          <br />
          <span>
            {s.line2}
            <em>
              {s.accent}
              <svg viewBox="0 0 200 15" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 13C23 5 161 -6 198 8Q146 4 3 15Z" fill="currentColor" />
              </svg>
            </em>
          </span>
        </h2>
        <p>{s.subtitle}</p>
      </div>

      <div className="ea-showcase" aria-hidden="true">
        <svg className="ea-orbit" viewBox="0 0 600 340" fill="none">
          <ellipse
            cx="300"
            cy="183"
            rx="290"
            ry="89"
            transform="rotate(-16 300 183)"
            stroke="#a7caff"
            strokeWidth="2.5"
            strokeDasharray="6 10"
            strokeLinecap="round"
          />
          <path
            d="M25 255C15 304 143 282 202 267M505 79C589 45 592 97 548 141"
            stroke="#83adff"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            className="ea-orbit-extra"
            d="m111 28 4.2 13.8L129 46l-13.8 4.2L111 64l-4-13.8L93 46l14-4.2Z"
            fill="#ffcf4c"
          />
          <path
            d="M503 242q4 17 18 19-14 2-18 19-3-17-17-19 15-2 17-19Z"
            stroke="#ffe17b"
            strokeWidth="2.8"
          />
          <circle cx="39" cy="155" r="5" fill="#73edb0" />
          <circle cx="509" cy="37" r="6" fill="#ff7566" />
          <circle cx="105" cy="298" r="4.6" fill="#ff8475" />
          <circle cx="567" cy="209" r="4" fill="#b1faff" />
        </svg>
        <img key={s.pic} src={s.pic} alt="" className="ea-feature" draggable="false" />
      </div>

      <div className="ea-story-nav">
        <div className="ea-dots">
          {STORIES.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              className="ea-dot"
              aria-label={`Show ${item.label}`}
              aria-pressed={idx === slide}
              onClick={() => setSlide(idx)}
            />
          ))}
        </div>
        <div className="ea-arrows">
          <button
            type="button"
            className="ea-arrow"
            aria-label="Previous slide"
            onClick={() => go(-1)}
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ea-arrow"
            aria-label="Next slide"
            onClick={() => go(1)}
          >
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  )
}
