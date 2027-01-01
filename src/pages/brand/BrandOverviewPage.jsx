import { ArrowRight, ChevronRight, Crown, Plus, Store } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'
import { useMarketplace } from '../../hooks/useMarketplace'
import { AUCTION_SLOTS } from '../../utils/constants'
import { formatClockParts, getInitials, resolveDropImage } from '../../utils/customerPortalHelpers'
import { formatMoney, getDaysLeft } from '../../utils/helpers'

function chipTone(status) {
  if (['Placed', 'New', 'Eligible', 'Shipped', 'Confirmed', 'Quoted'].includes(status)) return 'blue'
  if (['Closed', 'Cancelled', 'Archived'].includes(status)) return 'gray'
  if (['Pending', 'In Progress'].includes(status)) return 'gold'
  if (status === 'Declined') return 'red'
  return ''
}

export function BrandOverviewPage() {
  const { user } = useAuth()
  const { applications, interests, currentStandings, windowInfo, now } = useMarketplace()
  const { brandOrders } = useCart()
  const navigate = useNavigate()

  const firstName = (user?.name || 'Founder').trim().split(/\s+/)[0]
  const live = applications.filter((a) => a.expires && getDaysLeft(a.expires) > 0)
  const newLeads = interests.filter((i) => (i.status || 'New') === 'New')
  const newOrders = brandOrders.filter((o) => o.status === 'Placed')
  const cutoffBid = currentStandings[AUCTION_SLOTS - 1]?.amount || 0
  const topBid = currentStandings[0]?.amount || 0
  const clock = formatClockParts(now)

  const stats = [
    { key: 'new', label: 'New orders', value: newOrders.length, to: '/brand/orders', img: '/brand/new.webp' },
    { key: 'orders', label: 'Total orders', value: brandOrders.length, to: '/brand/orders', img: '/brand/orders.webp' },
    { key: 'drops', label: 'Live drops', value: live.length, to: '/brand/listings', img: '/brand/drops.webp' },
    { key: 'leads', label: 'New leads', value: newLeads.length, to: '/brand/leads', img: '/brand/leads.webp' },
  ]

  return (
    <div className="anim-in">
      {/* Hero Banner */}
      <section className="bp-hero">
        <div className="bp-hero-copy">
          <h1>
            Welcome back,{' '}
            <span>
              {firstName}!
              <svg viewBox="0 0 154 14" preserveAspectRatio="none" aria-hidden="true">
                <path d="M3 12 Q66 -4 151 7 Q86 6 4 14Z" fill="#ffbf13" />
              </svg>
            </span>
          </h1>
          <p className="bp-short-copy">Manage your drops, orders and leads.</p>
          <p className="bp-long-copy">
            You have <b>{newOrders.length} new order{newOrders.length === 1 ? '' : 's'}</b> and{' '}
            <b>{newLeads.length} new lead{newLeads.length === 1 ? '' : 's'}</b> to review.
          </p>
          <div className="bp-btns">
            <Link to="/brand/launch" className="bp-btn primary">
              <Plus size={17} aria-hidden="true" />
              Launch product
            </Link>
            <Link to="/brand/listings" className="bp-btn secondary">
              <Store size={17} aria-hidden="true" />
              My brands
            </Link>
          </div>
        </div>

        <div className="bp-hero-art" aria-hidden="true">
          <svg viewBox="0 0 500 220" fill="none">
            <g strokeLinecap="round">
              <path
                d="M19 149c-11-64 125-119 291-113 106 4 175 53 151 102-27 55-140 75-226 66"
                stroke="#fff"
                strokeWidth="2.3"
                strokeDasharray="7 9"
                transform="rotate(-14 244 120)"
              />
              <path d="M67 190Q121 228 431 78C490 49 466 29 408 42" stroke="#7897ff" strokeWidth="3.3" />
              <path d="M31 69l-8-7m22 2-1-13m-25 32-12-1M443 152l15-4m-15 16 9 7" stroke="#1f5ae9" strokeWidth="4" />
              <path d="m64 130 6 14 14 4-14 5-5 13-5-13-14-5 14-5Z" stroke="#ffb405" strokeWidth="3.5" />
              <path d="m399 22 4 10 11 4-11 3-4 11-3-11-11-3 11-4Z" fill="#ffb303" />
              <circle cx="90" cy="36" r="5" fill="#ff5348" />
              <circle cx="417" cy="186" r="5" fill="#18af82" />
            </g>
          </svg>
          <img src="/brand/shop.webp" alt="" />
        </div>
      </section>

      {/* 4 Glossy KPI Cards */}
      <section className="bp-stats" aria-label="Brand portal KPIs">
        {stats.map((st) => (
          <button key={st.key} type="button" className="bp-stat" onClick={() => navigate(st.to)}>
            <span className={`bp-stat-art ${st.key}`}>
              <img src={st.img} alt="" />
            </span>
            <span>
              <span className="bp-stat-label">{st.label}</span>
              <strong>{st.value}</strong>
            </span>
            <ChevronRight size={17} className="bp-stat-arrow" aria-hidden="true" />
          </button>
        ))}
      </section>

      {/* Main 2-column Brand Home */}
      <div className="bp-brand-home">
        <div className="bp-stack">
          {/* Recent Submissions */}
          <section className="bp-panel">
            <div className="bp-panel-title">
              <h2>Recent submissions</h2>
              <Link to="/brand/listings" className="bp-text-btn">
                View all <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            {applications.length > 0 ? (
              <div className="bp-tablelike">
                <div className="bp-labels">
                  <span>Brand &amp; product</span>
                  <span>Price</span>
                  <span>Status</span>
                  <span />
                </div>
                {applications.slice(0, 4).map((app) => {
                  const isLive = app.expires && getDaysLeft(app.expires) > 0
                  const statusLabel = isLive ? 'Live' : app.status
                  const imgSrc = resolveDropImage(app)
                  return (
                    <button
                      key={app.id}
                      type="button"
                      className="bp-tr"
                      onClick={() =>
                        navigate(
                          isLive
                            ? `/product/${app.id}`
                            : app.status === 'Eligible'
                              ? '/brand/auction'
                              : `/preview/${app.id}`
                        )
                      }
                    >
                      <span className="bp-summary-name">
                        <span className="bp-thumb">
                          {imgSrc ? (
                            <img src={imgSrc} alt="" referrerPolicy="no-referrer" />
                          ) : (
                            (app.brand || 'B').charAt(0).toUpperCase()
                          )}
                        </span>
                        <span className="bp-rowtext">
                          <strong>{app.brand}</strong>
                          <small>{app.title}</small>
                        </span>
                      </span>
                      <span className="bp-price-cell">{formatMoney(app.price || 0)}</span>
                      <span className={`bp-chip ${chipTone(statusLabel)}`}>{statusLabel}</span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="bp-empty">
                <img src="/brand/shop.webp" alt="" />
                <h3>Ready for your first drop?</h3>
                <p>Submit a product for review to join the next daily auction.</p>
                <Link to="/brand/launch" className="bp-btn primary sm">
                  <Plus size={15} aria-hidden="true" />
                  Launch product
                </Link>
              </div>
            )}
          </section>

          {/* Recent Orders */}
          <section className="bp-panel">
            <div className="bp-panel-title">
              <h2>Recent orders</h2>
              <Link to="/brand/orders" className="bp-text-btn">
                View all <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            {brandOrders.length > 0 ? (
              <div className="bp-tablelike">
                <div className="bp-labels">
                  <span>Product &amp; customer</span>
                  <span>Value</span>
                  <span>Status</span>
                  <span />
                </div>
                {brandOrders.slice(0, 4).map((o) => {
                  const firstItem = (o.items || [])[0]
                  const imgSrc = resolveDropImage(firstItem)
                  return (
                    <button
                      key={o.id}
                      type="button"
                      className="bp-tr"
                      onClick={() => navigate('/brand/orders')}
                    >
                      <span className="bp-summary-name">
                        <span className="bp-thumb">
                          {imgSrc ? (
                            <img src={imgSrc} alt="" referrerPolicy="no-referrer" />
                          ) : (
                            (o.brandName || 'O').charAt(0).toUpperCase()
                          )}
                        </span>
                        <span className="bp-rowtext">
                          <strong>{firstItem?.title || o.brandName}</strong>
                          <small>
                            #{o.orderCode} · {o.shipping?.fullName || o.customerName}
                          </small>
                        </span>
                      </span>
                      <span className="bp-price-cell">{formatMoney(o.total || 0)}</span>
                      <span className={`bp-chip ${chipTone(o.status)}`}>{o.status}</span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="bp-empty">
                <img src="/brand/orders.webp" alt="" />
                <h3>No orders yet</h3>
                <p>New product &amp; service orders appear here automatically.</p>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Auction Pulse + Token Wallet + Lead Inbox */}
        <div className="bp-stack">
          <section className="bp-pulse">
            <div className="bp-pulse-top">
              <h2>
                <Crown size={20} aria-hidden="true" />
                Today’s auction
              </h2>
              <span className={`bp-round-label ${windowInfo.open ? 'green' : ''}`}>
                {windowInfo.open ? 'Open' : 'Closed'}
              </span>
            </div>

            <div className="bp-pulse-center">
              <div>
                <div className="bp-clock-line">{clock.text}</div>
                <strong className="bp-clock">{clock.time}</strong>
              </div>
              <img src="/brand/gavel.webp" alt="" />
            </div>

            <div className="bp-pulse-details">
              <div>
                <span>Top bid</span>
                <strong>{formatMoney(topBid)}</strong>
              </div>
              <div>
                <span>20th cutoff</span>
                <strong>{formatMoney(cutoffBid)}</strong>
              </div>
            </div>

            <Link to="/brand/auction" className="bp-btn full">
              Open auction console <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </section>

          <section className="bp-panel">
            <div className="bp-panel-title" style={{ marginBottom: 14 }}>
              <h2>Token wallet</h2>
              <Link to="/brand/wallet" className="bp-text-btn">
                Buy tokens <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <div className="bp-token-flex">
              <img src="/brand/wallet.webp" alt="" />
              <div>
                <span className="bp-balance-num">
                  {Number(user?.tokenBalance || 0).toLocaleString('en-IN')} <small>TKN</small>
                </span>
                <p style={{ fontSize: 13 }}>
                  {Number(user?.lockedTokens || 0).toLocaleString('en-IN')} locked in bids · ₹1 = 1 TKN
                </p>
              </div>
            </div>
          </section>

          <section className="bp-panel bp-inbox-box">
            <div className="bp-panel-title" style={{ marginBottom: 10 }}>
              <h2>Lead inbox</h2>
              <Link to="/brand/leads" className="bp-text-btn">
                View all <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            {interests.length > 0 ? (
              <div>
                {interests.slice(0, 4).map((lead) => (
                  <button
                    key={lead.id}
                    type="button"
                    className="bp-summary"
                    onClick={() => navigate('/brand/leads')}
                  >
                    <span className="bp-summary-name">
                      <span className="bp-avatar">{getInitials(lead.customerName || 'C')}</span>
                      <span className="bp-rowtext">
                        <strong>{lead.customerName || 'Customer'}</strong>
                        <small>{lead.note || 'Registered interest'}</small>
                      </span>
                    </span>
                    <span className={`bp-chip ${chipTone(lead.status || 'New')}`}>
                      {lead.status || 'New'}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="bp-empty" style={{ padding: '20px 8px' }}>
                <img src="/brand/leads.webp" alt="" style={{ width: 58, height: 54 }} />
                <h3>No leads yet</h3>
                <p>Customer inquiries will appear here.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
