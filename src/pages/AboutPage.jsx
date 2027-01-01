import { ArrowDown, ArrowRight, ArrowUpRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

const FEATURED_MAKERS = [
  {
    name: 'Clay & Co.',
    city: 'Pune',
    slug: 'clay-co',
    spriteIndex: 0,
  },
  {
    name: 'Tiger Hill Coffee',
    city: 'Chikmagalur',
    slug: 'tiger-hill-coffee',
    spriteIndex: 1,
  },
  {
    name: 'Kalyan Botanicals',
    city: 'Jaipur',
    slug: 'kalyan-botanicals',
    spriteIndex: 2,
  },
  {
    name: 'Thread & Field',
    city: 'Bengaluru',
    slug: 'thread-field',
    spriteIndex: 3,
  },
]

const PRINCIPLES = [
  {
    title: '20 brands a day',
    description:
      'Browse a fresh mix of makers, from small-batch snack brands to independent design studios.',
  },
  {
    title: '60 days to shop',
    description:
      'Save your favourites, compare products and come back to shop before the drop closes.',
  },
  {
    title: 'A home for every brand',
    description:
      'Find each brand’s story, products and contact details in the Brand Registry, even after its drop ends.',
  },
]

function SwipeUnderline({ children }) {
  return (
    <span className="ab-swipe">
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

export function AboutPage() {
  const scrollToStory = () => {
    const el = document.getElementById('our-story')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="es-about anim-in">
      {/* Hero */}
      <section className="ab-hero" aria-labelledby="about-title">
        <div className="ab-hero-copy">
          <span className="ab-eyebrow">About EarlyStage</span>
          <h1 id="about-title">
            Small brands.
            <br />
            <span className="ab-blue">
              Big <SwipeUnderline>beginnings</SwipeUnderline>
            </span>
            <span className="ab-full-stop">.</span>
          </h1>
          <p>
            EarlyStage is where India’s independent brands meet the people who
            love discovering them first.
          </p>
          <div className="ab-hero-buttons ab-row">
            <Link className="ab-btn" to="/registry">
              Explore brands <ArrowUpRight size={20} strokeWidth={2.25} aria-hidden="true" />
            </Link>
            <button type="button" className="ab-plain-jump" onClick={scrollToStory}>
              Our story <ArrowDown size={19} strokeWidth={2.25} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="ab-founders">
          <svg
            viewBox="0 0 680 448"
            aria-hidden="true"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              fill="#ffe493"
              d="M66 305C49 227 105 116 218 91 359 59 480 59 587 146 657 204 644 323 567 364 475 413 108 434 66 305Z"
            />
            <path
              stroke="#64aa34"
              strokeWidth="5"
              d="M66 357C24 350 8 331 25 303 75 216 341 122 516 119 602 117 656 131 661 166 668 210 520 279 411 312"
            />
            <path stroke="#ff3945" strokeWidth="7" d="M91 110 67 91M82 127 57 122M111 99 101 76" />
            <path
              stroke="#ffb900"
              strokeWidth="3.7"
              fill="var(--ab-paper)"
              d="M399 28C399 45 391 54 377 55 391 55 399 66 399 79 401 65 408 56 421 55 406 54 401 46 399 28Z"
            />
            <path
              stroke="#ffbc00"
              strokeWidth="3.6"
              d="M39 192C39 207 32 214 19 215 32 217 38 223 39 238 41 223 47 218 58 215 46 214 40 205 39 192Z"
            />
            <path stroke="#215def" strokeWidth="5.7" d="M573 75 594 48M585 89 611 79" />
          </svg>
          <img
            src="/about/about-21.webp"
            className="ab-people"
            alt="Three independent creators with their mango snacks, skincare and pottery."
          />
          <svg
            viewBox="0 0 680 448"
            aria-hidden="true"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path stroke="#ff3945" strokeWidth="6.5" d="M636 259 662 243M640 275 668 274M640 291 657 300" />
            <path
              stroke="#ffb900"
              strokeWidth="3.6"
              fill="var(--ab-paper)"
              d="M79 348C78 369 72 376 57 377 73 378 79 388 79 402 82 386 88 379 102 377 87 375 81 367 79 348Z"
            />
          </svg>
        </div>
      </section>

      {/* Our Story */}
      <section id="our-story" className="ab-our-story" aria-labelledby="story-heading">
        <div className="ab-order-photo">
          <img
            src="/about/about-22.webp"
            alt="A maker packs a handmade blue and cream mug with a handwritten thank-you note."
          />
          <span aria-hidden="true" className="ab-tape" />
        </div>
        <div className="ab-words">
          <div className="ab-kicker">
            <span className="ab-live" aria-hidden="true" />
            Our story
          </div>
          <h2 id="story-heading">It starts with one order.</h2>
          <p>
            There’s a moment every founder remembers. Someone they’ve never met
            chooses something they made. Suddenly, a weekend project has its
            first customer.
          </p>
          <p>
            We built EarlyStage to make that first introduction easier. A potter
            in Pune can show you how she shapes a vase. A coffee roaster in
            Chikmagalur can tell you who grew the beans in your cup.
          </p>
          <div className="ab-signature">
            Team EarlyStage
            <svg
              aria-hidden="true"
              className="ab-doodle-heart"
              width="39"
              height="35"
              viewBox="0 0 50 45"
              fill="none"
              stroke="#f74041"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M24 39C16 33 1 20 4 10 6 2 16 6 21 18 25 7 36 -1 43 4 52 11 34 33 24 39Z" />
            </svg>
          </div>
        </div>
      </section>

      {/* How EarlyStage Works */}
      <section id="how" className="ab-how" aria-labelledby="steps-heading">
        <h2 id="steps-heading">
          How EarlyStage <SwipeUnderline>works</SwipeUnderline>
        </h2>
        <div className="ab-principles">
          {PRINCIPLES.map((item, idx) => (
            <article key={item.title} className="ab-principle">
              <div className={`ab-object ab-object-${idx}`} aria-hidden="true">
                <img src="/about/about-23.webp" alt="" />
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Made across India */}
      <section className="ab-makers" id="makers" aria-labelledby="makers-heading">
        <div className="ab-row ab-between ab-makers-top">
          <h2 id="makers-heading">
            Made across India<span className="ab-full-stop">.</span>
          </h2>
          <Link className="ab-link" to="/registry">
            View all brands <ArrowRight size={19} strokeWidth={2.1} aria-hidden="true" />
          </Link>
        </div>

        <div className="ab-maker-grid">
          {FEATURED_MAKERS.map((maker) => (
            <Link
              key={maker.slug}
              className={`ab-maker ab-maker-${maker.spriteIndex}`}
              to={`/brands/${maker.slug}`}
            >
              <span className="ab-workshop">
                <img src="/about/about-24.webp" alt="" />
              </span>
              <span className="ab-row ab-maker-details ab-between">
                <span>
                  <strong>{maker.name}</strong>
                  <span className="ab-city ab-row">
                    <MapPin size={15} strokeWidth={2} aria-hidden="true" />
                    {maker.city}
                  </span>
                </span>
                <span className="ab-out">
                  <ArrowUpRight size={20} strokeWidth={2.2} aria-hidden="true" />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Bottom Launch CTA */}
      <section className="ab-row ab-launch-band" aria-labelledby="launch-heading">
        <img src="/about/about-19.webp" className="ab-rocket" alt="" />
        <div>
          <h2 id="launch-heading">Building your own brand?</h2>
          <p>Create a brand page or get help with your launch.</p>
        </div>
        <div className="ab-row ab-launch-actions">
          <Link className="ab-service-link" to="/services">
            Explore services <ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" />
          </Link>
          <Link className="ab-btn" to="/registry/create">
            Launch your brand <ArrowUpRight size={20} strokeWidth={2.2} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  )
}
