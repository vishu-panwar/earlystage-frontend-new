import { ArrowUp, Link2, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useMarketplace } from '../../hooks/useMarketplace'
import '../../styles/discover-editorial.css'

export function Footer() {
  const { backendStatus, shareSite, storageWarning } = useMarketplace()
  const year = new Date().getFullYear()

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="es-foot">
      <div className="wrap">
        <div className="es-foot-row">
          <div className="es-foot-intro">
            <Link to="/" className="brand-mark" style={{ fontSize: 22 }}>
              <img src="/logo.png" alt="EarlyStage.in" width="19" height="30" />
              <span>
                EarlyStage<em>.in</em>
              </span>
            </Link>
            <p>
              India’s daily launch discovery marketplace — 20 emerging brands go
              live each day for a 60-day showcase.
            </p>
            <button
              type="button"
              className="es-foot-share"
              onClick={() => shareSite()}
            >
              <Link2 size={16} aria-hidden="true" />
              Share EarlyStage
            </button>
          </div>

          <div className="es-foot-col">
            <h3>Explore</h3>
            <Link to="/">Discover drops</Link>
            <Link to="/ending">Ending soon</Link>
            <Link to="/registry">Brand Registry</Link>
            <Link to="/brand-map">Brand Map</Link>
            <Link to="/saved">Saved drops</Link>
            <Link to="/archive">Past launches</Link>
          </div>

          <div className="es-foot-col">
            <h3>For founders</h3>
            <Link to="/registry/create">Create a brand page</Link>
            <Link to="/apply">Submit a drop</Link>
            <Link to="/services">Our services</Link>
            <Link to="/course">Course &amp; incubation</Link>
          </div>

          <div className="es-foot-col">
            <h3>Get help</h3>
            <Link to="/contact">Contact &amp; support</Link>
            <Link to="/customer/orders">Track an order</Link>
            <Link to="/how">How it works</Link>
            <Link to="/about">About us</Link>
          </div>
        </div>

        <div className="es-foot-legal">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
          <button type="button" className="es-foot-back-top" onClick={scrollToTop}>
            Back to top
            <ArrowUp size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="es-foot-mega" aria-label="EarlyStage.in">
          <svg
            viewBox="0 0 1200 244"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <text x="0" y="184" textLength="1199" lengthAdjust="spacingAndGlyphs">
              EarlyStage<tspan>.in</tspan>
            </text>
          </svg>
        </div>

        <div className="es-foot-fine">
          <span>© {year} EarlyStage.in · Operated by Gharbazaar Private Limited.</span>
          {import.meta.env.DEV && backendStatus === 'local' ? (
            <span>
              <ShieldCheck size={14} color="var(--amber-ink)" aria-hidden="true" />
              Dev offline preview
            </span>
          ) : (
            <span>
              Made in India <i className="es-foot-dot" aria-hidden="true" /> 0% platform commission
            </span>
          )}
        </div>

        {storageWarning && (
          <div style={{ paddingBottom: 18 }}>
            <div className="notice-box">
              Browser storage is unavailable. Changes will stay active until you reload this tab.
            </div>
          </div>
        )}
      </div>
    </footer>
  )
}
