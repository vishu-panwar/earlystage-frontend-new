import {
  ArrowUpRight,
  Bell,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  CreditCard,
  Crown,
  Inbox,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Plus,
  Search,
  SearchX,
  Settings2,
  Shield,
  Store,
  Wallet,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Outlet } from 'react-router-dom'
import { ConfirmModal } from '../common/ConfirmModal'
import { ToastContainer } from '../common/ToastContainer'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'
import { useMarketplace } from '../../hooks/useMarketplace'
import {
  getInitials,
  loadJsonStorage,
  saveJsonStorage,
} from '../../utils/customerPortalHelpers'
import { formatMoney } from '../../utils/helpers'
import { BrandModal } from './BrandModal'

function getBpAlertPrefsKey(uid) {
  return `es.bp.alerts.${uid || 'anon'}`
}
function getBpReadKey(uid) {
  return `es.bp.readAlerts.${uid || 'anon'}`
}

export function BrandPortalLayout() {
  const { user, logout } = useAuth()
  const { applications, interests, windowInfo, showToast } = useMarketplace()
  const { brandOrders } = useCart()
  const navigate = useNavigate()

  const [menuOpen, setMenuOpen] = useState(false)
  const [modal, setModal] = useState(null) // 'search' | 'notifications' | 'account' | 'help' | null
  const [searchQuery, setSearchQuery] = useState('')
  const [readState, setReadState] = useState(() => ({
    uid: user?.id || 'anon',
    ids: loadJsonStorage(getBpReadKey(user?.id), []),
  }))

  const readIds = useMemo(
    () =>
      readState.uid === (user?.id || 'anon')
        ? readState.ids
        : loadJsonStorage(getBpReadKey(user?.id), []),
    [readState, user?.id]
  )

  const newOrders = brandOrders.filter((o) => o.status === 'Placed').length
  const newLeads = interests.filter((i) => (i.status || 'New') === 'New').length
  const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform || '')

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setModal('search')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const notifications = useMemo(() => {
    const prefs = loadJsonStorage(getBpAlertPrefsKey(user?.id), {
      auction: true,
      orders: true,
      leads: true,
    })
    const items = []
    if (prefs.orders) {
      brandOrders.slice(0, 3).forEach((o) => {
        items.push({
          id: `bo-${o.id}-${o.status}`,
          text: `Order #${o.orderCode} (${o.brandName}) · ${o.status}`,
          to: '/brand/orders',
          label: 'Orders',
          Icon: Package,
        })
      })
    }
    if (prefs.leads) {
      interests.slice(0, 3).forEach((l) => {
        items.push({
          id: `bl-${l.id}-${l.status || 'New'}`,
          text: `${l.customerName || 'Customer'} sent a product inquiry.`,
          to: '/brand/leads',
          label: 'Lead Inbox',
          Icon: MessageSquare,
        })
      })
    }
    if (prefs.auction && windowInfo.open) {
      items.push({
        id: `ba-open-${windowInfo.day}`,
        text: 'Today’s daily auction window is open (9 AM – 4 PM IST).',
        to: '/brand/auction',
        label: 'Daily Auction',
        Icon: Crown,
      })
    }
    return items
  }, [brandOrders, interests, windowInfo.open, windowInfo.day, user?.id])

  const hasUnread = notifications.some((n) => !readIds.includes(n.id))

  const searchHits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const hits = []
    applications.forEach((p) => {
      const text = `${p.brand} ${p.title} ${p.city} ${p.status}`.toLowerCase()
      if (!q || text.includes(q)) {
        hits.push({
          key: `p-${p.id}`,
          title: p.brand,
          sub: `${p.title} · ${p.status}`,
          right: formatMoney(p.price || 0),
          to: '/brand/listings',
          Icon: Store,
        })
      }
    })
    brandOrders.forEach((o) => {
      const text = `${o.orderCode} ${o.brandName} ${o.shipping?.fullName || o.customerName}`.toLowerCase()
      if (!q || text.includes(q)) {
        hits.push({
          key: `o-${o.id}`,
          title: `Order #${o.orderCode}`,
          sub: `${o.brandName} · ${o.status}`,
          right: formatMoney(o.total || 0),
          to: '/brand/orders',
          Icon: Package,
        })
      }
    })
    interests.forEach((l) => {
      const text = `${l.customerName || ''} ${l.note || ''}`.toLowerCase()
      if (q && text.includes(q)) {
        hits.push({
          key: `l-${l.id}`,
          title: l.customerName || 'Customer Lead',
          sub: l.note || 'Inquiry',
          right: l.status || 'New',
          to: '/brand/leads',
          Icon: Inbox,
        })
      }
    })
    return hits.slice(0, 8)
  }, [applications, brandOrders, interests, searchQuery])

  const navGroups = [
    {
      label: 'Brand portal',
      items: [
        { to: '/brand', label: 'Overview', Icon: LayoutGrid, end: true },
        { to: '/brand/listings', label: 'My Brands', Icon: Store },
        { to: '/brand/launch', label: 'Launch Product', Icon: Plus },
        { to: '/brand/registry', label: 'Brand Page', Icon: Store },
        { to: '/brand/auction', label: 'Daily Auction', Icon: Crown, spot: true },
        { to: '/brand/wallet', label: 'Token Wallet', Icon: Wallet },
        { to: '/brand/orders', label: 'Orders', Icon: Package, badge: newOrders },
        { to: '/brand/leads', label: 'Lead Inbox', Icon: Inbox, badge: newLeads },
      ],
    },
    {
      label: 'Growth services',
      items: [
        { to: '/brand/services', label: 'Services', Icon: Briefcase },
        { to: '/brand/service-requests', label: 'Service Requests', Icon: ClipboardList },
      ],
    },
    {
      label: 'Account',
      items: [
        { to: '/brand/profile', label: 'Brand Profile', Icon: Building2 },
        { to: '/brand/billing', label: 'Payments & Billing', Icon: CreditCard },
        { to: '/brand/settings', label: 'Settings', Icon: Settings2 },
      ],
    },
  ]

  const markReadAndGo = (n) => {
    const uid = user?.id || 'anon'
    const next = Array.from(new Set([...readIds, n.id]))
    setReadState({ uid, ids: next })
    saveJsonStorage(getBpReadKey(user?.id), next)
    setModal(null)
    navigate(n.to)
  }

  const markAllRead = () => {
    const uid = user?.id || 'anon'
    const next = Array.from(new Set([...readIds, ...notifications.map((n) => n.id)]))
    setReadState({ uid, ids: next })
    saveJsonStorage(getBpReadKey(user?.id), next)
    showToast('All notifications marked as read.', 'info')
  }

  const handleLogout = async () => {
    setModal(null)
    setMenuOpen(false)
    await logout()
    showToast('Signed out successfully.', 'info')
    navigate('/')
  }

  return (
    <div className={`es-bp ${menuOpen ? 'menu-open' : ''}`}>
      {/* Fixed Left Sidebar */}
      <aside className="bp-sidebar" aria-label="Brand portal navigation">
        <div className="bp-logo-row">
          <Link to="/brand" className="bp-logo" onClick={() => setMenuOpen(false)}>
            <img src="/logo.png" alt="EarlyStage.in" width="21" height="32" />
            <span>
              EarlyStage<b>.in</b>
            </span>
          </Link>
          <button
            type="button"
            className="bp-icon-btn bp-mobile"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav aria-label="Brand portal">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="bp-group-label">{group.label}</div>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) => `bp-nav-item ${isActive ? 'active' : ''}`}
                >
                  <item.Icon size={19} strokeWidth={1.85} aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.badge > 0 ? (
                    <span className="bp-count">{item.badge}</span>
                  ) : item.spot ? (
                    <span className={`bp-spot ${windowInfo.open ? 'green' : ''}`} aria-hidden="true" />
                  ) : null}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="bp-mobile" style={{ flexDirection: 'column', marginTop: 10 }}>
          <Link to="/" className="bp-nav-item" onClick={() => setMenuOpen(false)}>
            <Store size={19} strokeWidth={1.85} />
            <span>Storefront</span>
          </Link>
        </div>

        <div className="bp-sidebar-bottom">
          <div className="bp-side-foot">
            <button
              type="button"
              className="bp-nav-item"
              onClick={() => {
                setMenuOpen(false)
                setModal('help')
              }}
            >
              <CircleHelp size={19} strokeWidth={1.85} />
              <span>Help centre</span>
            </button>
            <button type="button" className="bp-nav-item" onClick={handleLogout}>
              <LogOut size={19} strokeWidth={1.85} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      <button
        type="button"
        className="bp-scrim"
        aria-label="Close navigation"
        onClick={() => setMenuOpen(false)}
      />

      {/* Main */}
      <div className="bp-main">
        <header className="bp-header">
          <div className="bp-mobile bp-mobile-logo">
            <button
              type="button"
              className="bp-icon-btn"
              aria-label="Open navigation"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={20} />
            </button>
            <Link to="/brand" className="bp-logo">
              <img src="/logo.png" alt="EarlyStage.in" width="18" height="28" />
              <span>
                EarlyStage<b>.in</b>
              </span>
            </Link>
          </div>

          <button
            type="button"
            className="bp-search-top"
            aria-label="Search the brand portal"
            onClick={() => {
              setSearchQuery('')
              setModal('search')
            }}
          >
            <Search size={18} aria-hidden="true" />
            <span>Search products, orders, leads...</span>
            <kbd>{isMac ? '⌘' : 'Ctrl'} K</kbd>
          </button>

          <div className="bp-tools">
            <Link to="/brand/wallet" className="bp-coin-balance">
              <img src="/brand/coin.webp" alt="" />
              {Number(user?.tokenBalance || 0).toLocaleString('en-IN')} TKN
            </Link>

            <Link to="/" className="bp-store-link">
              Storefront <ArrowUpRight size={16} aria-hidden="true" />
            </Link>

            <span className="bp-divider" aria-hidden="true" />

            <button
              type="button"
              className="bp-icon-btn bp-notify"
              aria-label="Notifications"
              onClick={() => setModal('notifications')}
            >
              <Bell size={20} aria-hidden="true" />
              {hasUnread && <b aria-hidden="true" />}
            </button>

            <button
              type="button"
              className="bp-profile-trigger"
              aria-label="Account menu"
              onClick={() => setModal('account')}
            >
              <span className="bp-avatar">
                {user?.avatar ? (
                  <img src={user.avatar} alt="" referrerPolicy="no-referrer" />
                ) : (
                  getInitials(user?.name)
                )}
              </span>
              <ChevronDown size={16} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="bp-inner">
          <Outlet />
          <footer className="bp-footer">
            <span>© {new Date().getFullYear()} EarlyStage.in</span>
            <span>0% marketplace commission · Direct-to-brand commerce</span>
          </footer>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="bp-mobile bp-bottom-nav" aria-label="Quick navigation">
        <NavLink to="/brand" end className={({ isActive }) => (isActive ? 'active' : '')}>
          <LayoutGrid size={20} />
          <span>Overview</span>
        </NavLink>
        <NavLink to="/brand/listings" className={({ isActive }) => (isActive ? 'active' : '')}>
          <Store size={20} />
          <span>Brands</span>
        </NavLink>
        <NavLink to="/brand/launch" className={({ isActive }) => (isActive ? 'active' : '')}>
          <Plus size={20} />
          <span>Launch</span>
        </NavLink>
        <NavLink to="/brand/auction" className={({ isActive }) => (isActive ? 'active' : '')}>
          <Crown size={20} />
          <span>Auction</span>
        </NavLink>
        <NavLink to="/brand/orders" className={({ isActive }) => (isActive ? 'active' : '')}>
          <Package size={20} />
          <span>Orders</span>
        </NavLink>
      </nav>

      {/* Modals */}
      {modal === 'search' && (
        <BrandModal title="Search brand portal" onClose={() => setModal(null)}>
          <label className="bp-inline-search" style={{ width: '100%', marginBottom: 12 }}>
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              autoFocus
              style={{ width: '100%', height: 42 }}
              placeholder="Search products, orders, leads…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </label>
          {searchHits.length > 0 ? (
            <div>
              {searchHits.map((hit) => (
                <button
                  key={hit.key}
                  type="button"
                  className="bp-line-row"
                  onClick={() => {
                    setModal(null)
                    navigate(hit.to)
                  }}
                >
                  <span className="bp-glyph">
                    <hit.Icon size={18} />
                  </span>
                  <span className="bp-rowtext">
                    <strong>{hit.title}</strong>
                    <small>{hit.sub}</small>
                  </span>
                  <strong style={{ fontSize: 13.5 }}>{hit.right}</strong>
                </button>
              ))}
            </div>
          ) : (
            <div className="bp-empty" style={{ padding: '24px 8px' }}>
              <span className="bp-empty-icon">
                <SearchX size={26} />
              </span>
              <h3>No matches</h3>
              <p>Try another brand name, order code, or customer name.</p>
            </div>
          )}
        </BrandModal>
      )}

      {modal === 'notifications' && (
        <BrandModal title="Notifications" onClose={() => setModal(null)}>
          {notifications.length > 0 ? (
            <>
              <div>
                {notifications.map((n) => {
                  const unread = !readIds.includes(n.id)
                  return (
                    <button
                      key={n.id}
                      type="button"
                      className="bp-line-row"
                      onClick={() => markReadAndGo(n)}
                    >
                      <span className="bp-glyph">
                        <n.Icon size={18} />
                      </span>
                      <span className="bp-rowtext">
                        <strong>{n.text}</strong>
                        <small>{n.label}</small>
                      </span>
                      {unread ? <span className="bp-unread" /> : <ChevronRight size={16} />}
                    </button>
                  )
                })}
              </div>
              {hasUnread && (
                <button type="button" className="bp-btn full" onClick={markAllRead}>
                  Mark all as read
                </button>
              )}
            </>
          ) : (
            <div className="bp-empty" style={{ padding: '28px 8px' }}>
              <span className="bp-empty-icon">
                <Bell size={26} />
              </span>
              <h3>You’re all caught up</h3>
              <p>Orders, auction alerts, and leads appear here automatically.</p>
            </div>
          )}
        </BrandModal>
      )}

      {modal === 'account' && (
        <BrandModal title="My account" onClose={() => setModal(null)}>
          <div className="bp-identity">
            <span className="bp-avatar">
              {user?.avatar ? (
                <img src={user.avatar} alt="" referrerPolicy="no-referrer" />
              ) : (
                getInitials(user?.name)
              )}
            </span>
            <div>
              <h3>{user?.name || 'Founder'}</h3>
              <p>{user?.email}</p>
            </div>
          </div>

          {[
            { to: '/brand/profile', label: 'Brand profile', Icon: Building2 },
            { to: '/brand/billing', label: 'Payments & billing', Icon: CreditCard },
            { to: '/brand/settings', label: 'Settings & privacy', Icon: Settings2 },
          ].map((item) => (
            <button
              key={item.to}
              type="button"
              className="bp-nav-item"
              onClick={() => {
                setModal(null)
                navigate(item.to)
              }}
            >
              <item.Icon size={19} strokeWidth={1.85} />
              <span>{item.label}</span>
            </button>
          ))}

          {user?.role === 'admin' && (
            <button
              type="button"
              className="bp-nav-item"
              onClick={() => {
                setModal(null)
                navigate('/admin')
              }}
            >
              <Shield size={19} strokeWidth={1.85} />
              <span>Switch to Admin Portal</span>
            </button>
          )}

          <hr className="bp-hr" />
          <button type="button" className="bp-nav-item" onClick={() => setModal('help')}>
            <CircleHelp size={19} strokeWidth={1.85} />
            <span>Help centre</span>
          </button>
          <button type="button" className="bp-nav-item" onClick={handleLogout}>
            <LogOut size={19} strokeWidth={1.85} />
            <span>Sign out</span>
          </button>
        </BrandModal>
      )}

      {modal === 'help' && (
        <BrandModal title="Help centre" onClose={() => setModal(null)}>
          <div className="bp-faq">
            {[
              [
                'How does the daily auction work?',
                'Every day from 9 AM to 4 PM IST, the top 20 distinct brands win a 60-day live showcase slot. Earlier bids win ties.',
              ],
              [
                'How do bidding tokens work?',
                '₹1 = 1 token. Raising a bid locks only the additional difference. Top 20 winners consume their locked tokens; outside Top 20 auto-release.',
              ],
              [
                'Does EarlyStage charge commission on product orders?',
                'No — EarlyStage charges ₹0 (0% commission). Connect your own Razorpay/UPI link and India Post/Shiprocket courier API in Brand Profile.',
              ],
              [
                'How does my Brand Page differ from a 60-day drop?',
                'Your Brand Page (/brands/slug) is permanent inside the Brand Registry and stays live even after a 60-day drop graduates.',
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </BrandModal>
      )}

      <ToastContainer />
      <ConfirmModal />
    </div>
  )
}
