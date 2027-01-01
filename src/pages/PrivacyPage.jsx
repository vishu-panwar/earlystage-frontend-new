import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useMarketplace } from '../hooks/useMarketplace'

export function PrivacyPage() {
  const { backendStatus } = useMarketplace()

  return (
    <div className="anim-in">
      <div className="page-head">
        <span className="kicker">Privacy &amp; data</span>
        <h1>What’s stored here</h1>
        <p>Transparent details about local demo storage and external links.</p>
      </div>

      <section className="panel prose-panel">
        <h2>
          Current mode:{' '}
          {backendStatus === 'connected' ? 'API connected' : 'Local browser demo'}
        </h2>
        <p>
          Saved brands, submitted applications, simulated bids, and interest
          notes are stored locally in your browser’s <code>localStorage</code>{' '}
          when offline so you can explore the full marketplace workflow
          immediately.
        </p>
        <ul>
          <li>Use fictional information while testing — no emails, orders, or payments are sent.</li>
          <li>Supplied product image URLs load directly from the remote HTTPS host you enter.</li>
          <li>External brand links and click-to-load embedded storefronts connect you to that site only when requested.</li>
          <li>You can wipe all locally saved demo data anytime from Workspace → Reset demo.</li>
        </ul>
        <div>
          <Link to="/dashboard" className="btn btn-sm">
            Open Workspace <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  )
}
