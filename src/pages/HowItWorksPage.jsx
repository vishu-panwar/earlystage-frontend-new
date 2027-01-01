import { ArrowRight, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FAQ_ITEMS } from '../utils/constants'

export function HowItWorksPage() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <div className="anim-in">
      <div className="page-head">
        <span className="kicker">How it works</span>
        <h1>From bid to brand page.</h1>
        <p>
          Every emerging brand follows the same transparent three-step path to
          reach early adopters across India.
        </p>
      </div>

      <section className="steps-grid">
        <article className="step-card">
          <span className="step-num">01</span>
          <h3>Prepare your brand page</h3>
          <p>
            List your product natively on EarlyStage or embed your existing HTTPS
            product page. A quick moderation review checks formatting before
            bidding unlocks.
          </p>
          <Link to="/apply" className="text-link">
            Create a brand page <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </article>

        <article className="step-card">
          <span className="step-num">02</span>
          <h3>Bid 9 AM – 4 PM IST</h3>
          <p>
            Each day in India, the 20 highest bids from distinct brands win that
            day’s batch. Top 3 earn podium crowns. Earlier submissions win ties.
          </p>
          <Link to="/brand/auction" className="text-link">
            Open Brand Auction console <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </article>

        <article className="step-card">
          <span className="step-num">03</span>
          <h3>Go live for 60 days</h3>
          <p>
            Shoppers discover, save, visit your storefront, or leave notes of
            early interest. After 60 days your listing gracefully moves to the
            archive.
          </p>
          <Link to="/" className="text-link">
            Explore live drops <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </article>
      </section>

      <section style={{ marginTop: 52, maxWidth: 820 }}>
        <h2>Frequently asked questions</h2>
        <div className="faq-list">
          {FAQ_ITEMS.map((item, idx) => {
            const open = openIndex === idx
            return (
              <div key={item.q} className="faq-item">
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={open}
                  onClick={() => setOpenIndex(open ? -1 : idx)}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={18}
                    style={{
                      flexShrink: 0,
                      transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 180ms ease',
                    }}
                    aria-hidden="true"
                  />
                </button>
                {open && <div className="faq-answer">{item.a}</div>}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
