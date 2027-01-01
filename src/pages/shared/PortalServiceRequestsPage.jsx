import { ArrowRight, Briefcase, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useMarketplace } from '../../hooks/useMarketplace'
import { useServices } from '../../hooks/useServices'
import { formatMoney } from '../../utils/helpers'
import { ENQUIRY_STATUSES } from '../../utils/servicesConstants'

function chipTone(status) {
  if (status === 'Quoted') return 'blue'
  if (status === 'In Progress') return 'gold'
  if (status === 'Closed') return 'gray'
  return ''
}

export function PortalServiceRequestsPage() {
  const { user } = useAuth()
  const { enquiries, deleteEnquiry, services, savedSlugs } = useServices()
  const { openConfirm, showToast } = useMarketplace()
  const [filter, setFilter] = useState('All')

  const browsePath = user?.role === 'brand' ? '/brand/services' : '/services'
  const rows = enquiries.filter((e) => (filter === 'All' ? true : e.status === filter))
  const savedServices = services.filter((s) => savedSlugs.includes(s.slug))

  return (
    <div className="anim-in">
      <div className="bp-page-head">
        <div>
          <h1>Service requests</h1>
          <p>Track proposals, quotes and project timelines for your {user?.role} account.</p>
        </div>
        <Link to={browsePath} className="bp-btn primary">
          <Briefcase size={16} aria-hidden="true" />
          Browse services
        </Link>
      </div>

      <div className="bp-filters" role="group" aria-label="Filter service requests">
        {['All', ...ENQUIRY_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            className={`bp-filter ${filter === st ? 'selected' : ''}`}
            aria-pressed={filter === st}
            onClick={() => setFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="bp-records">
        {rows.length > 0 ? (
          rows.map((item) => (
            <article key={item.id} className="bp-panel">
              <div className="bp-record-top">
                <span>
                  <b>{item.serviceTitle}</b>
                  {item.timeline ? ` · ${item.timeline}` : ''}
                </span>
                <span className={`bp-chip ${chipTone(item.status)}`}>{item.status}</span>
              </div>

              <p className="bp-quote">{item.message}</p>

              {item.quoteSummary && (
                <div className="bp-notice" style={{ marginTop: 10 }}>
                  <span>
                    <strong>Team quote:</strong> {item.quoteSummary}
                  </span>
                </div>
              )}

              <div className="bp-record-foot">
                <strong style={{ fontSize: 15 }}>
                  {item.quoteAmount !== null && item.quoteAmount !== undefined
                    ? `Quote: ${formatMoney(item.quoteAmount)}`
                    : 'Awaiting quote'}
                </strong>
                {item.status === 'Requested' && (
                  <button
                    type="button"
                    className="bp-btn danger sm"
                    aria-label="Cancel request"
                    onClick={() =>
                      openConfirm({
                        title: 'Cancel service request?',
                        message: `Remove your enquiry for ${item.serviceTitle}?`,
                        confirmLabel: 'Cancel request',
                        danger: true,
                        onConfirm: async () => {
                          try {
                            await deleteEnquiry(item.id)
                          } catch (err) {
                            showToast(err.response?.data?.error || 'Could not cancel.', 'error')
                          }
                        },
                      })
                    }
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Cancel
                  </button>
                )}
              </div>
            </article>
          ))
        ) : (
          <div className="bp-panel bp-wide">
            <div className="bp-empty">
              <span className="bp-empty-icon">
                <Briefcase size={26} />
              </span>
              <h3>No service requests yet</h3>
              <p>Choose a website, app, GST, trademark, or branding service to request a quote.</p>
              <Link to={browsePath} className="bp-btn primary">
                Explore services <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </div>

      {savedServices.length > 0 && (
        <section style={{ marginTop: 28 }}>
          <div className="bp-panel-title">
            <h2>Saved services ({savedServices.length})</h2>
            <Link to={browsePath} className="bp-text-btn">
              Manage in catalog <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="bp-cards" style={{ marginTop: 8 }}>
            {savedServices.map((svc) => (
              <Link key={svc.slug} to={browsePath} className="bp-card">
                <div className="bp-card-photo">
                  <img src={svc.image} alt="" />
                </div>
                <div className="bp-card-info">
                  <strong style={{ fontSize: 15.5, color: 'var(--bp-ink)' }}>{svc.title}</strong>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
