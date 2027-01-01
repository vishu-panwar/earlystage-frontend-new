import { Database, HardDrive, Share2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useMarketplace } from '../../hooks/useMarketplace'

export function Footer() {
  const { backendStatus, shareSite, storageWarning } = useMarketplace()

  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand-col">
          <Link to="/" className="brand-mark" style={{ fontSize: 22 }}>
            <img src="/logo.png" alt="EarlyStage.in" width="19" height="30" />
            <span>
              EarlyStage<em>.in</em>
            </span>
          </Link>
          <p>
            India’s daily launch discovery marketplace — 20 emerging brands go live
            each day for a 60-day showcase.
          </p>
          <div className="footer-social" aria-label="Share EarlyStage">
            <a
              className="social-icon-btn"
              aria-label="Share on LinkedIn"
              href="https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fearlystage.in%2F"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.3 18H5.7v-8h2.6v8ZM7 8.8A1.5 1.5 0 1 1 7 5.8a1.5 1.5 0 0 1 0 3ZM18.3 18h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.8V18h-2.6v-8h2.6v1.1c.4-.6 1-1.3 2.4-1.3 1.7 0 2.9 1.1 2.9 3.6V18Z" />
              </svg>
            </a>
            <a
              className="social-icon-btn"
              aria-label="Share on X"
              href="https://twitter.com/intent/tweet?url=https%3A%2F%2Fearlystage.in%2F"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M2 3h6l5.2 7L19 3h2l-7 8.3L22 22h-6l-5.8-7.8L3.7 22H1.6l7.6-9.1Zm3 1.5 12 16h2L7 4.5Z" fillRule="evenodd" />
              </svg>
            </a>
            <button
              type="button"
              className="share-inline-btn"
              onClick={() => shareSite()}
            >
              <Share2 size={13} strokeWidth={2.2} aria-hidden="true" />
              Share
            </button>
          </div>
        </div>

        <div className="footer-col">
          <h3>Explore</h3>
          <Link to="/">Live drops</Link>
          <Link to="/ending">Ending soon</Link>
          <Link to="/registry">Brand Registry</Link>
          <Link to="/brand-map">Brand Map</Link>
          <Link to="/services">Services</Link>
          <Link to="/course">Startup Course</Link>
          <Link to="/archive">Past launches</Link>
        </div>

        <div className="footer-col">
          <h3>Company</h3>
          <Link to="/about">About us</Link>
          <Link to="/apply">Launch your brand</Link>
          <Link to="/registry/create">Create brand page</Link>
          <Link to="/dashboard">Workspace</Link>
        </div>

        <div className="footer-col">
          <h3>Support</h3>
          <Link to="/contact">Contact &amp; support</Link>
          <Link to="/how">How it works</Link>
          <Link to="/saved">Saved brands</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
        </div>
      </div>

      <div className="wrap footer-bottom">
        <span>
          © 2027 EarlyStage.in · Operated by Gharbazaar Private Limited.
        </span>
        <span className="mode-pill">
          {backendStatus === 'connected' ? (
            <>
              <Database size={12} color="var(--green)" aria-hidden="true" />
              MongoDB connected
            </>
          ) : backendStatus === 'checking' ? (
            <>
              <Database size={12} color="var(--blue)" aria-hidden="true" />
              Connecting…
            </>
          ) : (
            <>
              <HardDrive size={12} color="var(--blue)" aria-hidden="true" />
              Local demo mode
            </>
          )}
        </span>
      </div>

      {storageWarning && (
        <div className="wrap" style={{ paddingBottom: 16 }}>
          <div className="notice-box">
            Browser storage is unavailable. Changes will stay active until you reload this tab.
          </div>
        </div>
      )}
    </footer>
  )
}
