import { ArrowRight, Check, Eye, MapPin, Plus, SearchX, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMarketplace } from '../../hooks/useMarketplace'
import { resolveDropImage } from '../../utils/customerPortalHelpers'
import { formatMoney, getDaysLeft } from '../../utils/helpers'

const FILTERS = ['All', 'Live', 'Eligible', 'Pending', 'Declined']

function chipTone(status) {
  if (status === 'Eligible') return 'blue'
  if (status === 'Pending') return 'gold'
  if (status === 'Declined') return 'red'
  return ''
}

export function BrandListingsPage() {
  const {
    applications,
    bids,
    reviewApplication,
    deleteApplication,
    openConfirm,
    backendStatus,
  } = useMarketplace()
  const [filter, setFilter] = useState('All')

  const rows = applications.filter((app) => {
    const isLive = app.expires && getDaysLeft(app.expires) > 0
    if (filter === 'All') return true
    if (filter === 'Live') return isLive
    return !isLive && app.status === filter
  })

  return (
    <div className="anim-in">
      <div className="bp-page-head">
        <div>
          <h1>My brands</h1>
          <p>Manage product submissions, check eligibility and track live drops.</p>
        </div>
        <Link to="/brand/launch" className="bp-btn primary">
          <Plus size={17} aria-hidden="true" />
          Launch product
        </Link>
      </div>

      <div className="bp-filters" role="tablist" aria-label="Filter submissions">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            className={`bp-filter ${filter === f ? 'selected' : ''}`}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {rows.length > 0 ? (
        <div className="bp-cards">
          {rows.map((app) => {
            const latestBid = bids
              .filter((b) => String(b.id || b.listingId) === String(app.id))
              .at(-1)
            const isLive = app.expires && getDaysLeft(app.expires) > 0
            const daysLeft = isLive ? getDaysLeft(app.expires) : 0
            const statusLabel = isLive ? 'Live' : app.status
            const imgSrc = resolveDropImage(app)

            return (
              <article key={app.id} className="bp-card">
                <div className="bp-card-photo">
                  {imgSrc ? (
                    <img src={imgSrc} alt={app.title} referrerPolicy="no-referrer" />
                  ) : (
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'grid',
                        placeItems: 'center',
                        background: 'linear-gradient(135deg, #e8f0ff, #f6f8fd)',
                        color: 'var(--bp-blue)',
                        fontSize: 38,
                        fontWeight: 800,
                      }}
                    >
                      {(app.brand || 'B').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className={`bp-chip ${chipTone(statusLabel)}`}>{statusLabel}</span>
                </div>

                <div className="bp-card-info">
                  <div className="bp-product-line">
                    <h3>{app.brand}</h3>
                    <strong>{formatMoney(app.price || 0)}</strong>
                  </div>
                  <p style={{ fontSize: 14, marginTop: 4 }}>{app.title}</p>
                  <div className="bp-meta">
                    <MapPin size={13} aria-hidden="true" />
                    <span>{app.city || 'India'}</span>
                    <span>·</span>
                    <span>{app.category}</span>
                  </div>

                  {latestBid && (
                    <p style={{ marginTop: 8, fontSize: 12.5, color: 'var(--bp-blue)', fontWeight: 650 }}>
                      Bid: {formatMoney(latestBid.amount)} · {latestBid.result || 'Active today'}
                    </p>
                  )}

                  {app.moderationNote && (
                    <p style={{ marginTop: 6, fontSize: 12.5 }}>Note: {app.moderationNote}</p>
                  )}

                  <div className="bp-record-foot" style={{ marginTop: 'auto', paddingTop: 12 }}>
                    <Link
                      to={isLive ? `/product/${app.id}` : `/preview/${app.id}`}
                      className="bp-btn sm"
                    >
                      <Eye size={14} aria-hidden="true" />
                      {isLive ? 'View' : 'Preview'}
                    </Link>

                    <div className="bp-btns" style={{ gap: 6 }}>
                      {isLive ? (
                        <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--bp-muted)' }}>
                          {daysLeft} days left
                        </span>
                      ) : app.status === 'Eligible' ? (
                        <Link to="/brand/auction" className="bp-text-btn" style={{ fontSize: 13 }}>
                          Auction <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      ) : (
                        <>
                          {import.meta.env.DEV && app.status === 'Pending' && backendStatus === 'connected' && (
                            <button
                              type="button"
                              className="bp-text-btn"
                              style={{ fontSize: 12.5 }}
                              onClick={() => reviewApplication(app.id, 'Eligible', 'Self-cleared in dev')}
                            >
                              <Check size={14} aria-hidden="true" />
                              Dev approve
                            </button>
                          )}
                          <button
                            type="button"
                            className="bp-icon-btn"
                            aria-label={`Delete ${app.brand}`}
                            onClick={() =>
                              openConfirm({
                                title: `Delete ${app.brand}?`,
                                message: 'This will remove the submission permanently.',
                                confirmLabel: 'Delete',
                                danger: true,
                                onConfirm: () => deleteApplication(app.id),
                              })
                            }
                          >
                            <Trash2 size={15} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="bp-panel" style={{ marginTop: 20 }}>
          <div className="bp-empty">
            {applications.length ? (
              <>
                <span className="bp-empty-icon">
                  <SearchX size={28} />
                </span>
                <h3>Nothing matches this filter</h3>
                <p>Try another status filter or view all submissions.</p>
                <button type="button" className="bp-btn" onClick={() => setFilter('All')}>
                  View all
                </button>
              </>
            ) : (
              <>
                <img src="/brand/shop.webp" alt="" />
                <h3>No submissions yet</h3>
                <p>Create a product card and submit it for review.</p>
                <Link to="/brand/launch" className="bp-btn primary">
                  <Plus size={16} aria-hidden="true" />
                  Launch product
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
