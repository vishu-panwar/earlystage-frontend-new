import { ArrowRight, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CustomerDropCard } from '../../components/customer/CustomerDropCard'
import { CustomerProductModal } from '../../components/customer/CustomerProductModal'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'
import { useMarketplace } from '../../hooks/useMarketplace'
import { formatDateIN, getChipTone, resolveDropImage } from '../../utils/customerPortalHelpers'

export function CustomerOverviewPage() {
  const { user } = useAuth()
  const { activeDrops, isSaved, interests, findProduct } = useMarketplace()
  const { cartCount, customerOrders } = useCart()
  const navigate = useNavigate()
  const [selectedProduct, setSelectedProduct] = useState(null)

  const firstName = (user?.name || 'there').trim().split(/\s+/)[0]
  const realDrops = activeDrops.filter((p) => !p.demo)
  const savedDrops = realDrops.filter((p) => isSaved(p.id))
  const endingSoon = realDrops
    .filter((p) => p.days > 0 && p.days <= 7)
    .sort((a, b) => a.days - b.days)
    .slice(0, 3)

  const statItems = [
    { key: 'cart', label: 'Cart items', value: cartCount, to: '/customer/cart', img: '/customer/cart.webp' },
    { key: 'orders', label: 'My orders', value: customerOrders.length, to: '/customer/orders', img: '/customer/orders.webp' },
    { key: 'saved', label: 'Saved brands', value: savedDrops.length, to: '/customer/saved', img: '/customer/saved.webp' },
    { key: 'requests', label: 'My requests', value: interests.length, to: '/customer/requests', img: '/customer/requests.webp' },
  ]

  return (
    <div className="anim-in">
      {/* Hero Banner */}
      <section className="cp-hero">
        <div className="cp-hero-copy">
          <h1>
            Welcome back,{' '}
            <span>
              {firstName}!
              <svg viewBox="0 0 154 14" preserveAspectRatio="none" aria-hidden="true">
                <path d="M3 12 Q66 -4 151 7 Q86 6 4 14Z" fill="#ffbf13" />
              </svg>
            </span>
          </h1>
          <p className="cp-short-copy">
            {realDrops.length > 0 ? (
              <>Shop <b>{realDrops.length} live drop{realDrops.length === 1 ? '' : 's'}</b> from Indian brands.</>
            ) : (
              <>Fresh drops from Indian brands appear here as they launch.</>
            )}
          </p>
          <p className="cp-long-copy">
            {realDrops.length > 0 ? (
              <>Explore today’s <b>{realDrops.length} live drop{realDrops.length === 1 ? '' : 's'}</b> from emerging Indian brands.</>
            ) : (
              <>Real brand launches appear here live as soon as founders publish.</>
            )}
          </p>
          <Link to="/customer/discover" className="cp-btn primary">
            Discover drops <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>

        <div className="cp-hero-art" aria-hidden="true">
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
          <img src="/customer/box.webp" alt="" />
        </div>
      </section>

      {/* 4 Glossy KPI Cards */}
      <section className="cp-stats" aria-label="Customer overview metrics">
        {statItems.map((st) => (
          <button key={st.key} type="button" className="cp-stat" onClick={() => navigate(st.to)}>
            <span className={`cp-stat-art ${st.key}`}>
              <img src={st.img} alt="" />
            </span>
            <span>
              <span className="cp-stat-label">{st.label}</span>
              <strong>{st.value}</strong>
            </span>
            <ChevronRight size={17} className="cp-stat-arrow" aria-hidden="true" />
          </button>
        ))}
      </section>

      {/* Top 2-column Row: Saved Brands + Recent Orders */}
      <div className="cp-dashboard">
        <section className="cp-panel">
          <div className="cp-panel-title">
            <h2>Saved brands</h2>
            <Link to="/customer/saved" className="cp-text-btn">
              View all <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          {savedDrops.length > 0 ? (
            <div className="cp-compact-grid">
              {savedDrops.slice(0, 3).map((p) => (
                <CustomerDropCard
                  key={p.id}
                  product={p}
                  compact
                  onOpen={setSelectedProduct}
                />
              ))}
            </div>
          ) : (
            <div className="cp-empty">
              <img src="/customer/saved.webp" alt="" />
              <h3>Keep your favourites here</h3>
              <p>Tap a heart to save a brand for later.</p>
              <Link to="/customer/discover" className="cp-btn primary sm">
                Discover drops <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>

        <section className="cp-panel">
          <div className="cp-panel-title">
            <h2>Recent orders</h2>
            <Link to="/customer/orders" className="cp-text-btn">
              View all <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          {customerOrders.length > 0 ? (
            <div>
              {customerOrders.slice(0, 3).map((ord) => {
                const firstItem = (ord.items || [])[0]
                const extraCount = Math.max(0, (ord.items || []).length - 1)
                const imgSrc = resolveDropImage(firstItem)
                return (
                  <button
                    key={ord.id}
                    type="button"
                    className="cp-summary"
                    onClick={() => navigate('/customer/orders')}
                  >
                    <span className="cp-thumb">
                      {imgSrc ? (
                        <img src={imgSrc} alt="" referrerPolicy="no-referrer" />
                      ) : (
                        (ord.brandName || 'O').charAt(0).toUpperCase()
                      )}
                    </span>
                    <span className="cp-rowtext">
                      <strong>
                        {ord.brandName}
                        {extraCount > 0 ? ` +${extraCount}` : ''}
                      </strong>
                      <small>
                        #{ord.orderCode} · {formatDateIN(ord.createdAt || ord.createdAtMs)}
                      </small>
                    </span>
                    <span className={`cp-chip ${getChipTone(ord.status)}`}>{ord.status}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="cp-empty">
              <img src="/customer/orders.webp" alt="" />
              <h3>No orders yet</h3>
              <p>Your orders will appear here.</p>
              <Link to="/customer/discover" className="cp-text-btn" style={{ marginTop: 4 }}>
                Explore drops <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* Bottom 2-column Row: Ending Soon + Recent Inquiries */}
      <div className="cp-dashboard lower">
        <section className="cp-panel">
          <div className="cp-panel-title">
            <h2>Ending soon</h2>
            <Link to="/customer/ending" className="cp-text-btn">
              View all <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          {endingSoon.length > 0 ? (
            <div className="cp-compact-grid">
              {endingSoon.map((p) => (
                <CustomerDropCard
                  key={p.id}
                  product={p}
                  compact
                  deadline
                  onOpen={setSelectedProduct}
                />
              ))}
            </div>
          ) : (
            <div className="cp-empty">
              <h3>No drops ending this week</h3>
              <p>Every live brand still has plenty of time left in the showcase.</p>
            </div>
          )}
        </section>

        <section className="cp-panel">
          <div className="cp-panel-title">
            <h2>Recent inquiries</h2>
            <Link to="/customer/requests" className="cp-text-btn">
              View all <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          {interests.length > 0 ? (
            <div>
              {interests.slice(0, 3).map((req) => {
                const product = findProduct(req.listingId)
                const imgSrc = resolveDropImage(product)
                const status = req.status || 'New'
                return (
                  <button
                    key={req.id}
                    type="button"
                    className="cp-summary"
                    onClick={() => navigate('/customer/requests')}
                  >
                    <span className="cp-thumb">
                      {imgSrc ? (
                        <img src={imgSrc} alt="" referrerPolicy="no-referrer" />
                      ) : (
                        (product?.brand || 'B').charAt(0).toUpperCase()
                      )}
                    </span>
                    <span className="cp-rowtext">
                      <strong>{product?.brand || 'Brand listing'}</strong>
                      <small>{req.createdAt ? formatDateIN(req.createdAt, true) : req.note || 'Sent inquiry'}</small>
                    </span>
                    <span className={`cp-chip ${getChipTone(status)}`}>{status}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="cp-empty">
              <img src="/customer/requests.webp" alt="" />
              <h3>No inquiries yet</h3>
              <p>Ask a founder a question from any drop.</p>
            </div>
          )}
        </section>
      </div>

      {selectedProduct && (
        <CustomerProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  )
}
