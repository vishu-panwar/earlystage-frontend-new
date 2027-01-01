import { ClipboardList } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ServicesCatalog } from '../../components/services/ServicesCatalog'

export function PortalServicesPage() {
  return (
    <div className="anim-in">
      <div className="bp-page-head">
        <div>
          <h1>EarlyStage services</h1>
          <p>
            Get help with websites, apps, GST, trademarks, registration and growing your brand.
          </p>
        </div>
        <Link to="/brand/service-requests" className="bp-btn">
          <ClipboardList size={16} aria-hidden="true" />
          My requests
        </Link>
      </div>
      <ServicesCatalog embedded />
    </div>
  )
}
