import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  Compass,
  CreditCard,
  Heart,
  Inbox,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Search,
  SearchX,
  Settings2,
  Shield,
  ShoppingCart,
  Store,
  Truck,
  UserRound,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { billingApi } from '../../api/billingApi'
import { ConfirmModal } from '../common/ConfirmModal'
import { ToastContainer } from '../common/ToastContainer'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'
import { useMarketplace } from '../../hooks/useMarketplace'
import {
  formatClockParts,
  getAlertPrefsKey,
  getInitials,
  getReadAlertsKey,
  loadJsonStorage,
  resolveDropImage,
  saveJsonStorage,
} from '../../utils/customerPortalHelpers'
import { formatMoney } from '../../utils/helpers'
import { CustomerModal } from './CustomerModal'
import { CustomerProductModal } from './CustomerProductModal'

function PlusCrownSvg() {
  return (
    <svg className="cp-crown" viewBox="0 0 74 65" aria-hidden="true">
      <defs>
        <linearGradient id="cpCrownGrad" x2=".5" y2="1">
          <stop stopColor="#fff28b" />
          <stop offset=".53" stopColor="#ffcb15" />
          <stop offset="1" stopColor="#ff8c0c" />
        </linearGradient>
      </defs>
      <g transform="rotate(12 40 32)">
        <path
          d="M9 17 25 29 37 9 49 29 65 17 58 50Q38 56 16 50Z"
          fill="url(#cpCrownGrad)"
          stroke="#f89c12"
          strokeWidth="2"
        />
        <path d="M17 52Q38 57 57 52" stroke="#ee7b0e" strokeWidth="6" strokeLinecap="round" />
        <path d="M17 50Q38 55 57 50" stroke="#ffdc38" strokeWidth="5" strokeLinecap="round" />
        <g fill="url(#cpCrownGrad)">
          <circle cx="9" cy="17" r="5" />
          <circle cx="37" cy="8" r="6" />
          <circle cx="65" cy="17" r="5" />
        </g>
        <path d="M37 27 43 35 37 43 31 35Z" fill="white" />
      </g>
    </svg>
  )
}

export function CustomerPortalLayout() {
  const { user, logout } = useAuth()
  const { activeDrops, savedIds, interests, now, showToast } = useMarketplace()
  const { cartCount, customerOrders } = useCart()
  const navigate = useNavigate()
  const location = useLocation()

  const [menuOpen, setMenuOpen] = useState(false)
  const [modal, setModal] = useState(null) // 'search' | 'notifications' | 'profile' | 'help' | 'schedule' | null
  const [searchQuery, setSearchQuery] = useState('')
  const [quickProduct, setQuickProduct] = useState(null)
  const [isPlusActive, setIsPlusActive] = useState(false)
  const [readState, setReadState] = useState(() => ({
    uid: user?.id || 'anon',
    ids: loadJsonStorage(getReadAlertsKey(user?.id), []),
  }))
  const readIds = useMemo(
    () =>
      readState.uid === (user?.id || 'anon')
        ? readState.ids
        : loadJsonStorage(getReadAlertsKey(user?.id), []),
    [readState, user?.id]
  )

  const clock = formatClockParts(now)
  const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform || '')
  const newRequestsCount = interests.filter((r) => (r.status || 'New') === 'New').length

  useEffect(() => {
    let active = true
    if (user) {
      billingApi
        .get('customer')
        .then((res) => {
          if (active && res?.profile) {
            setIsPlusActive(res.profile.planId === 'plus' && res.profile.subscriptionStatus === 'active')
          }
        })
        .catch(() => {})
    }
    return () => {
      active = false
    }
  }, [user])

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
    const prefs = loadJsonStorage(getAlertPrefsKey(user?.id), {
      orders: true,
      requests: true,
      drops: true,
    })
    const items = []
    if (prefs.orders) {
      customerOrders.slice(0, 3).forEach((ord) => {
        items.push({
          id: `ord-${ord.id}-${ord.status}`,
          text: `Order #${ord.orderCode} (${ord.brandName}) is ${ord.status}.`,
          to: '/customer/orders',
          label: 'My Orders',
          Icon: Truck,
        })
      })
    }
    if (prefs.requests) {
      interests.slice(0, 3).forEach((req) => {
        items.push({
          id: `req-${req.id}-${req.status || 'New'}`,
          text:
            req.status === 'Contacted'
              ? `Founder replied to your inquiry (${req.status}).`
              : `Your inquiry request is marked ${req.status || 'New'}.`,
          to: '/customer/requests',
          label: 'My Requests',
          Icon: MessageSquare,
        })
      })
    }
    if (prefs.drops) {
      const ending = activeDrops.filter((p) => p.days > 0 && p.days <= 7)
      if (ending.length > 0) {
        items.push({
          id: `ending-${ending.length}`,
          text: `${ending.length} drop${ending.length === 1 ? '' : 's'} ending within 7 days.`,
          to: '/customer/ending',
          label: 'Ending Soon',
          Icon: Clock3,
        })
      }
    }
    return items
  }, [customerOrders, interests, activeDrops, user?.id])

  const hasUnread = notifications.some((n) => !readIds.includes(n.id))

  const markReadAndGo = (n) => {
    const uid = user?.id || 'anon'
    const next = Array.from(new Set([...readIds, n.id]))
    setReadState({ uid, ids: next })
    saveJsonStorage(getReadAlertsKey(user?.id), next)
    setModal(null)
    navigate(n.to)
  }

  const markAllRead = () => {
    const uid = user?.id || 'anon'
    const next = Array.from(new Set([...readIds, ...notifications.map((n) => n.id)]))
    setReadState({ uid, ids: next })
    saveJsonStorage(getReadAlertsKey(user?.id), next)
    showToast('All notifications marked as read.', 'info')
  }

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = activeDrops.filter((p) => {
      if (!q) return true
      return [p.brand, p.title, p.city, p.category].join(' ').toLowerCase().includes(q)
    })
    return list.slice(0, 7)
  }, [activeDrops, searchQuery])

  const handleLogout = async () => {
    setModal(null)
    setMenuOpen(false)
    await logout()
    showToast('Signed out successfully.', 'info')
    navigate('/')
  }

  const navGroups = [
    {
      label: 'Customer portal',
      items: [
        { to: '/customer', label: 'Overview', Icon: LayoutGrid, end: true },
        { to: '/customer/discover', label: 'Discover Drops', Icon: Compass },
        { to: '/customer/saved', label: 'Saved Brands', Icon: Heart, badge: savedIds.length || 0 },
        { to: '/customer/ending', label: 'Ending Soon', Icon: Clock3 },
      ],
    },
    {
      label: 'Shopping',
      items: [
        { to: '/customer/cart', label: 'My Cart', Icon: ShoppingCart, badge: cartCount || 0 },
        { to: '/customer/orders', label: 'My Orders', Icon: Package },
        { to: '/customer/requests', label: 'My Requests', Icon: Inbox, badge: newRequestsCount || 0 },
      ],
    },
    {
      label: 'Account',
      items: [
        { to: '/customer/billing', label: 'Payments & Billing', Icon: CreditCard },
        { to: '/customer/settings', label: 'Settings', Icon: Settings2 },
      ],
    },
  ]

  const isAccountActive =
    location.pathname.startsWith('/customer/billing') ||
    location.pathname.startsWith('/customer/settings')

  return (
    <div className={`es-cp ${menuOpen ? 'menu-open' : ''}`}>
      {/* Fixed Left Sidebar */}
      <aside className="cp-sidebar" aria-label="Customer portal navigation">
        <div className="cp-logo-row">
          <Link to="/customer" className="cp-logo" onClick={() => setMenuOpen(false)}>
            <img src="/logo.png" alt="EarlyStage.in" width="21" height="32" />
            <span>
              EarlyStage<b>.in</b>
            </span>
          </Link>
          <button
            type="button"
            className="cp-icon-btn cp-mobile"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav aria-label="Customer portal">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="cp-group-label">{group.label}</div>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) => `cp-nav-item ${isActive ? 'active' : ''}`}
                >
                  <item.Icon size={19} strokeWidth={1.85} aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.badge > 0 && <span className="cp-count">{item.badge}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="cp-mobile" style={{ flexDirection: 'column', marginTop: 12 }}>
          <Link to="/" className="cp-nav-item" onClick={() => setMenuOpen(false)}>
            <Store size={19} strokeWidth={1.85} aria-hidden="true" />
            <span>Storefront</span>
          </Link>
        </div>

        <div className="cp-sidebar-bottom">
          <button
            type="button"
            className="cp-upgrade"
            onClick={() => {
              setMenuOpen(false)
              navigate('/customer/billing')
            }}
          >
            <PlusCrownSvg />
            <strong>EarlyStage Plus</strong>
            <span>
              {isPlusActive
                ? 'Free shipping is active.'
                : 'Free shipping and early access to new drops.'}
            </span>
            <b>
              {isPlusActive ? 'Manage plan' : 'Explore Plus'} <ArrowRight size={15} aria-hidden="true" />
            </b>
          </button>

          <div className="cp-side-foot">
            <button
              type="button"
              className="cp-nav-item"
              onClick={() => {
                setMenuOpen(false)
                setModal('help')
              }}
            >
              <CircleHelp size={19} strokeWidth={1.85} aria-hidden="true" />
              <span>Help centre</span>
            </button>
            <button type="button" className="cp-nav-item" onClick={handleLogout}>
              <LogOut size={19} strokeWidth={1.85} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      <button
        type="button"
        className="cp-scrim"
        aria-label="Close navigation"
        onClick={() => setMenuOpen(false)}
      />

      {/* Main Content */}
      <div className="cp-main">
        <header className="cp-header">
          <div className="cp-mobile cp-mobile-logo">
            <button
              type="button"
              className="cp-icon-btn"
              aria-label="Open navigation"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={20} />
            </button>
            <Link to="/customer" className="cp-logo">
              <img src="/logo.png" alt="EarlyStage.in" width="18" height="28" />
              <span>
                EarlyStage<b>.in</b>
              </span>
            </Link>
          </div>

          <button
            type="button"
            className="cp-search-top"
            aria-label="Search drops and brands"
            onClick={() => {
              setSearchQuery('')
              setModal('search')
            }}
          >
            <Search size={18} aria-hidden="true" />
            <span>Search drops and brands</span>
            <kbd>{isMac ? '⌘ K' : 'Ctrl K'}</kbd>
          </button>

          <div className="cp-tools">
            <button
              type="button"
              className={`cp-timing ${clock.live ? 'live' : ''}`}
              onClick={() => setModal('schedule')}
            >
              <span className="cp-indicator" aria-hidden="true" />
              <span>
                {clock.text} <strong>{clock.time}</strong>
              </span>
            </button>

            <Link to="/" className="cp-store-link">
              Storefront <ArrowUpRight size={16} aria-hidden="true" />
            </Link>

            <span className="cp-divider" aria-hidden="true" />

            <button
              type="button"
              className="cp-icon-btn cp-notify"
              aria-label="Notifications"
              onClick={() => setModal('notifications')}
            >
              <Bell size={20} aria-hidden="true" />
              {hasUnread && <b aria-hidden="true" />}
            </button>

            <button
              type="button"
              className="cp-profile-trigger"
              aria-label="Account menu"
              onClick={() => setModal('profile')}
            >
              <span className="cp-avatar">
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

        <div className="cp-inner">
          <Outlet />
          <footer className="cp-footer">
            <span>© {new Date().getFullYear()} EarlyStage.in</span>
            <span>0% marketplace commission · Direct-to-brand commerce</span>
          </footer>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="cp-mobile cp-bottom-nav" aria-label="Quick navigation">
        <NavLink to="/customer" end className={({ isActive }) => (isActive ? 'active' : '')}>
          <LayoutGrid size={20} />
          <span>Overview</span>
        </NavLink>
        <NavLink to="/customer/discover" className={({ isActive }) => (isActive ? 'active' : '')}>
          <Compass size={20} />
          <span>Discover</span>
        </NavLink>
        <NavLink to="/customer/saved" className={({ isActive }) => (isActive ? 'active' : '')}>
          <Heart size={20} />
          <span>Saved</span>
        </NavLink>
        <NavLink to="/customer/cart" className={({ isActive }) => (isActive ? 'active' : '')}>
          <ShoppingCart size={20} />
          <span>Cart</span>
          {cartCount > 0 && <b>{cartCount}</b>}
        </NavLink>
        <button
          type="button"
          className={isAccountActive ? 'active' : ''}
          onClick={() => setModal('profile')}
        >
          <UserRound size={20} />
          <span>Account</span>
        </button>
      </nav>

      {/* Modals */}
      {modal === 'search' && (
        <CustomerModal title="Search drops" onClose={() => setModal(null)}>
          <label className="cp-inline-search" style={{ width: '100%', marginBottom: 12 }}>
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              autoFocus
              style={{ width: '100%', height: 42 }}
              placeholder="Try coffee, beauty, skincare, or Jaipur"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </label>
          {searchResults.length > 0 ? (
            <div>
              {searchResults.map((p) => {
                const imgSrc = resolveDropImage(p)
                return (
                  <button
                    key={p.id}
                    type="button"
                    className="cp-line-row"
                    onClick={() => {
                      setModal(null)
                      setQuickProduct(p)
                    }}
                  >
                    <span className="cp-thumb" style={{ width: 52, height: 46 }}>
                      {imgSrc ? <img src={imgSrc} alt="" referrerPolicy="no-referrer" /> : p.brand?.charAt(0)}
                    </span>
                    <span className="cp-rowtext">
                      <strong>{p.brand}</strong>
                      <small>{p.title}</small>
                    </span>
                    <strong style={{ fontSize: 14, color: 'var(--cp-ink)' }}>{formatMoney(p.price || 0)}</strong>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="cp-empty" style={{ padding: '24px 8px' }}>
              <span className="cp-empty-icon">
                <SearchX size={26} />
              </span>
              <h3>No results</h3>
              <p>Try a product name, category, or city.</p>
            </div>
          )}
        </CustomerModal>
      )}

      {modal === 'notifications' && (
        <CustomerModal title="Notifications" onClose={() => setModal(null)}>
          {notifications.length > 0 ? (
            <>
              <div>
                {notifications.map((n) => {
                  const unread = !readIds.includes(n.id)
                  const Icon = n.Icon
                  return (
                    <button
                      key={n.id}
                      type="button"
                      className="cp-line-row"
                      onClick={() => markReadAndGo(n)}
                    >
                      <span className="cp-glyph">
                        <Icon size={19} aria-hidden="true" />
                      </span>
                      <span className="cp-rowtext">
                        <strong>{n.text}</strong>
                        <small>{n.label}</small>
                      </span>
                      {unread ? <span className="cp-unread" /> : <ChevronRight size={16} />}
                    </button>
                  )
                })}
              </div>
              {hasUnread && (
                <button type="button" className="cp-btn full" onClick={markAllRead}>
                  Mark all as read
                </button>
              )}
            </>
          ) : (
            <div className="cp-empty" style={{ padding: '28px 8px' }}>
              <span className="cp-empty-icon">
                <Bell size={26} />
              </span>
              <h3>You’re all caught up</h3>
              <p>Order and founder inquiry updates will appear here.</p>
            </div>
          )}
        </CustomerModal>
      )}

      {modal === 'profile' && (
        <CustomerModal title="My account" onClose={() => setModal(null)}>
          <div className="cp-identity">
            <span className="cp-avatar">
              {user?.avatar ? (
                <img src={user.avatar} alt="" referrerPolicy="no-referrer" />
              ) : (
                getInitials(user?.name)
              )}
            </span>
            <div>
              <h3>{user?.name || 'Customer'}</h3>
              <p>{user?.email}</p>
            </div>
          </div>

          {[
            { to: '/customer/orders', label: 'My orders', Icon: Package },
            { to: '/customer/requests', label: 'My requests', Icon: Inbox },
            { to: '/customer/billing', label: 'Payments & billing', Icon: CreditCard },
            { to: '/customer/settings', label: 'Settings & privacy', Icon: Settings2 },
          ].map((item) => (
            <button
              key={item.to}
              type="button"
              className="cp-nav-item"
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
              className="cp-nav-item"
              onClick={() => {
                setModal(null)
                navigate('/admin')
              }}
            >
              <Shield size={19} strokeWidth={1.85} />
              <span>Switch to Admin Portal</span>
            </button>
          )}

          <hr className="cp-hr" />

          <button type="button" className="cp-nav-item" onClick={() => setModal('help')}>
            <CircleHelp size={19} strokeWidth={1.85} />
            <span>Help centre</span>
          </button>
          <button type="button" className="cp-nav-item" onClick={handleLogout}>
            <LogOut size={19} strokeWidth={1.85} />
            <span>Sign out</span>
          </button>
        </CustomerModal>
      )}

      {modal === 'help' && (
        <CustomerModal title="Help centre" onClose={() => setModal(null)}>
          <div className="cp-faq">
            {[
              [
                'When can I discover drops?',
                'The daily showcase auction runs from 9 AM to 4 PM IST. Winning brands remain live for a 60-day shopping window.',
              ],
              [
                'How do I contact a founder?',
                'Open any drop card and choose “I’m interested”. You can track your inquiry live in My Requests.',
              ],
              [
                'Are there any EarlyStage marketplace fees?',
                'No — EarlyStage charges ₹0 (0% commission) on direct-to-brand orders. Brands connect their own payment links and courier rules.',
              ],
              [
                'Where can I track my order?',
                'Open My Orders and select Track order to view status history, courier details, and downloadable receipts.',
              ],
              [
                'How is my personal data protected?',
                'Visit Settings → Privacy to export your personal data or raise a request under India’s DPDP Act, 2023.',
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </CustomerModal>
      )}

      {modal === 'schedule' && (
        <CustomerModal title="Daily drops" onClose={() => setModal(null)}>
          <p style={{ fontSize: 14.5 }}>
            New brands compete daily from 9 AM to 4 PM IST for 20 featured spots. Browse each winning drop for up to 60 days.
          </p>
          <div className="cp-notice">
            <Clock3 size={17} aria-hidden="true" />
            <span>
              Current window: <strong>{clock.live ? 'Open now' : 'Between rounds'}</strong> ({clock.text} {clock.time})
            </span>
          </div>
          <button
            type="button"
            className="cp-btn primary"
            onClick={() => {
              setModal(null)
              navigate('/customer/discover')
            }}
          >
            Discover drops <ArrowRight size={16} aria-hidden="true" />
          </button>
        </CustomerModal>
      )}

      {quickProduct && (
        <CustomerProductModal product={quickProduct} onClose={() => setQuickProduct(null)} />
      )}

      <ToastContainer />
      <ConfirmModal />
    </div>
  )
}
