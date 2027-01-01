import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, Star } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ServicesCatalog } from '../components/services/ServicesCatalog'

const CLIENTELE = [
  { name: 'Kalyan Botanicals', meta: 'Beauty & care · Jaipur', slug: 'kalyan-botanicals', init: 'KB', bg: '#84382c', fg: '#fff2dc', verified: true },
  { name: 'Nirmala Pantry', meta: 'Food & drink · Indore', slug: 'nirmala-pantry', init: 'NP', bg: '#ffcb28', fg: '#8f1b1b', verified: true },
  { name: 'Violet Audio', meta: 'Tech · Gurugram', slug: 'violet-audio', init: 'VA', bg: '#6640a2', fg: '#f8f0ff', verified: true },
  { name: 'Move Athletics', meta: 'Fashion · New Delhi', slug: 'move-athletics', init: 'MA', bg: '#ee551c', fg: '#fff', verified: true },
  { name: 'Thread & Field', meta: 'Accessories · Bengaluru', slug: 'thread-field', init: 'T&F', bg: '#174637', fg: '#f9f1d9', verified: true },
  { name: 'Clay & Co.', meta: 'Home & living · Pune', slug: 'clay-co', init: 'C&C', bg: '#b75936', fg: '#ffedce', verified: false },
  { name: 'Zest Soda', meta: 'Food & drink · Goa', slug: 'zest-soda', init: 'ZS', bg: '#cee52a', fg: '#23531f', verified: true },
  { name: 'Studio Forma', meta: 'Home & living · Ahmedabad', slug: 'studio-forma', init: 'SF', bg: '#815042', fg: '#fff', verified: true },
]

const TESTIMONIALS = [
  {
    name: 'Aditi Mehra',
    role: 'Founder, Kalyan Botanicals · Jaipur',
    service: 'Website & Brand Page',
    avatar: '/registry/images/aditi.webp',
    bg: '#f7e1d4',
    fg: '#7b3523',
    quote:
      'EarlyStage helped us move from WhatsApp orders to a clean brand storefront and press kit in one week. Every milestone stayed clear inside our portal.',
  },
  {
    name: 'Neha Patel',
    role: 'Co-founder, Nirmala Pantry · Indore',
    service: 'GST & Trademark',
    initials: 'NP',
    bg: '#fff0bd',
    fg: '#8a5900',
    quote:
      'Compliance used to slow down every retail conversation. Having GST, MSME and trademark filings structured with upfront quotes gave us total clarity before our first D2C drop.',
  },
  {
    name: 'Ishaan Nair',
    role: 'Founder, NomadCraft · Mumbai',
    service: 'Automation & Launch',
    initials: 'IN',
    bg: '#dde8ff',
    fg: '#1b479e',
    quote:
      'Their team automated our order confirmations and helped us prep our launch listing cleanly. We saved days of setup work right before opening our batch.',
  },
]

function SwipeUnderline() {
  return (
    <svg viewBox="0 0 220 20" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M1 16.7C21 6 144 -3.4 207 4.4c6.2.8 10.6 2 12.3 3.7.35.4-.3.7-.8.62C163 .95 50.2 11.8 1.7 18.3.25 18.52-.53 17.5 1 16.7Z"
        fill="#ffc31a"
      />
    </svg>
  )
}

function PathArrow({ className = '' }) {
  return (
    <svg aria-hidden="true" className={`svc-pointer ${className}`} viewBox="0 0 186 42">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 31Q95 -15 181 29" strokeDasharray="5 8" />
        <path d="m174 17 9.6 13.8-16.6 2.1" />
      </g>
    </svg>
  )
}

export function ServicesPage() {
  const [externalTopic, setExternalTopic] = useState(null)

  return (
    <div className="anim-in">
      {/* Hero — pixel-faithful match to EarlyStage-Services.html */}
      <section className="svc-hero">
        <div className="svc-hero-intro">
          <div className="svc-eyebrow">For entrepreneurs &amp; brands</div>
          <h1>
            Start your business.
            <br />
            <span style={{ color: 'var(--blue)' }}>
              Build your{' '}
              <span className="svc-underline">
                brand
                <SwipeUnderline />
              </span>
            </span>
            <span className="svc-dot">.</span>
          </h1>
          <p className="svc-hero-sub">
            From company registration to app development, get expert help at
            every stage — for both emerging brands and first-time founders.
          </p>
          <div className="svc-hero-actions">
            <a href="#services" className="btn btn-lg">
              Explore services
              <ArrowDown size={18} strokeWidth={2.5} aria-hidden="true" />
            </a>
            <a href="#how" className="text-link">
              How it works
            </a>
          </div>
        </div>
        <div className="svc-hero-art">
          <img
            src="/services/service-1.webp"
            width="1440"
            height="960"
            fetchPriority="high"
            alt="EarlyStage launch and business services illustration"
          />
        </div>
      </section>

      {/* Catalog */}
      <ServicesCatalog
        externalEnquiryTopic={externalTopic}
        onClearExternalEnquiry={() => setExternalTopic(null)}
      />

      {/* Our Clientele */}
      <section className="svc-clientele" id="clientele" aria-labelledby="clientele-heading">
        <div className="svc-band-head">
          <div>
            <div className="svc-eyebrow">Our clientele</div>
            <h2 id="clientele-heading">
              Trusted by{' '}
              <span className="svc-underline">
                emerging brands
                <SwipeUnderline />
              </span>
            </h2>
            <p>
              Independent Indian founders across beauty, food, home, fashion and
              tech launching with EarlyStage.
            </p>
          </div>
          <Link to="/registry" className="text-link">
            View Brand Registry <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="svc-client-grid">
          {CLIENTELE.map((client) => (
            <Link key={client.slug} to={`/brands/${client.slug}`} className="svc-client-card">
              <span
                className="svc-client-mark"
                style={{ background: client.bg, color: client.fg }}
                aria-hidden="true"
              >
                {client.init}
              </span>
              <span className="svc-client-meta">
                <strong className="svc-client-name">
                  {client.name}
                  {client.verified && (
                    <BadgeCheck size={15} color="#2467f5" aria-label="Verified brand" />
                  )}
                </strong>
                <span className="svc-client-sub">{client.meta}</span>
              </span>
            </Link>
          ))}
        </div>

        <div className="svc-stats-strip">
          <div className="svc-stat-item">
            <strong>9 Services</strong>
            <span>Registration to app launch</span>
          </div>
          <div className="svc-stat-item">
            <strong>12 Showcase</strong>
            <span>Brands across Indian cities</span>
          </div>
          <div className="svc-stat-item">
            <strong>20 Drops / Day</strong>
            <span>Curated 60-day visibility</span>
          </div>
          <div className="svc-stat-item">
            <strong>Portal Tracking</strong>
            <span>Quotes &amp; updates in one place</span>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="svc-testimonials" id="testimonials" aria-labelledby="testimonials-heading">
        <div className="svc-band-head">
          <div>
            <div className="svc-eyebrow">Testimonials</div>
            <h2 id="testimonials-heading">
              What founders{' '}
              <span className="svc-underline">
                say
                <SwipeUnderline />
              </span>
            </h2>
            <p>
              Stories from makers and small teams using EarlyStage launch and
              compliance services.
            </p>
          </div>
        </div>

        <div className="svc-test-grid">
          {TESTIMONIALS.map((t) => (
            <article key={t.name} className="svc-test-card">
              <div className="svc-test-top">
                <span className="svc-test-stars" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} size={15} fill="currentColor" strokeWidth={1.6} aria-hidden="true" />
                  ))}
                </span>
                <span className="badge">{t.service}</span>
              </div>

              <p className="svc-test-quote">“{t.quote}”</p>

              <div className="svc-test-author">
                <div
                  className="svc-test-avatar"
                  style={{ background: t.bg, color: t.fg }}
                  aria-hidden="true"
                >
                  {t.avatar ? <img src={t.avatar} alt="" /> : t.initials}
                </div>
                <div>
                  <strong>{t.name}</strong>
                  <span>{t.role}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="svc-sample-note">
          Sample clientele and founder testimonials shown for preview — replace
          with verified client logos and quotes before public launch.
        </p>
      </section>

      {/* How it works */}
      <section className="svc-how" id="how">
        <h2>
          How it{' '}
          <span className="svc-underline">
            works
            <SwipeUnderline />
          </span>
        </h2>
        <div className="svc-steps">
          <div className="svc-step">
            <div className="svc-sticker">
              <img src="/services/service-11.webp" loading="lazy" alt="" />
            </div>
            <h3>1. Pick a service</h3>
            <p>Choose what you need and share a few details about your business.</p>
          </div>
          <div className="svc-step">
            <div className="svc-sticker">
              <img src="/services/service-12.webp" loading="lazy" alt="" />
            </div>
            <h3>2. Review your quote</h3>
            <p>See what’s included, how much it costs and when to expect it.</p>
          </div>
          <div className="svc-step">
            <div className="svc-sticker">
              <img src="/services/service-13.webp" loading="lazy" alt="" />
            </div>
            <h3>3. Get started</h3>
            <p>Approve the quote and track progress in your EarlyStage portal.</p>
          </div>
          <PathArrow />
          <PathArrow className="last" />
        </div>
      </section>

      {/* Advice Banner */}
      <section className="svc-advice">
        <div className="svc-sticker">
          <img src="/services/service-14.webp" loading="lazy" alt="" />
        </div>
        <div>
          <h2>Not sure where to start?</h2>
          <p>Tell us about your business. We’ll help you pick the right services.</p>
        </div>
        <svg aria-hidden="true" className="svc-advice-draw" viewBox="0 0 145 52" fill="none">
          <path
            d="M4 29c27-25 66-18 57 3.5C52.4 52.8 33 31.4 60 20c25-10.6 53.5-5.3 76.4 10.8m-8.7-15.9 11 17.3-21 2"
            stroke="#202126"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <button
          type="button"
          className="btn btn-lg"
          style={{ marginLeft: 'auto' }}
          onClick={() => setExternalTopic('general')}
        >
          Talk to an expert
          <ArrowUpRight size={19} strokeWidth={2.2} aria-hidden="true" />
        </button>
      </section>
    </div>
  )
}
