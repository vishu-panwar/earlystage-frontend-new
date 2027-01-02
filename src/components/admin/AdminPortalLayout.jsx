import {
  Activity,
  BarChart3,
  Bell,
  Box,
  Briefcase,
  Building2,
  CreditCard,
  Crown,
  DatabaseBackup,
  ExternalLink,
  FileText,
  GraduationCap,
  Headset,
  Image,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Shield,
  SlidersHorizontal,
  Store,
  TicketPercent,
  UserCog,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { fetchAdminStatsApi } from '../../api/adminApi'
import { searchAdminProApi } from '../../api/adminProApi'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'
import { useMarketplace } from '../../hooks/useMarketplace'
import { useServices } from '../../hooks/useServices'
import '../../styles/admin-pro.css'
import { formatClockCountdown } from '../../utils/helpers'
import { ConfirmModal } from '../common/ConfirmModal'
import { ToastContainer } from '../common/ToastContainer'

export function AdminPortalLayout() {
  const { user, logout } = useAuth()
  const { now, windowInfo, applications, showToast, syncFromBackend } = useMarketplace()
  const { enquiries } = useServices()
  const { brandOrders } = useCart()
  const navigate = useNavigate()
  const location = useLocation()

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [modal, setModal] = useState(null) // 'search' | 'alerts' | 'health' | 'account' | null
  const [searchQ, setSearchQ] = useState('')
  const [liveHits, setLiveHits] = useState([])
  const [stats, setStats] = useState(null)
  const [refreshTick, setRefreshTick] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const createRef = useRef(null)

  const countdown = formatClockCountdown(now)
  const pendingCount = applications.filter((a) => a.status === 'Pending').length
  const openOrders = brandOrders.filter((o) => o.status === 'Placed').length
  const openEnquiries = enquiries.filter((e) => e.status === 'Requested').length

  const loadStats = useCallback(() => {
    return fetchAdminStatsApi()
      .then((res) => setStats(res))
      .catch(() => {})
  }, [])

  useEffect(() => {
    loadStats()
  }, [loadStats, refreshTick])

  useEffect(() => {
    if (modal !== 'search' || searchQ.trim().length < 2) {
      return undefined
    }
    let active = true
    const timer = window.setTimeout(() => {
      searchAdminProApi(searchQ.trim())
        .then((rows) => {
          if (active) setLiveHits(rows || [])
        })
        .catch(() => {
          if (active) setLiveHits([])
        })
    }, 200)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [modal, searchQ])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setModal('search')
      } else if (e.key === 'Escape') {
        setCreateOpen(false)
        setModal(null)
      }
    }
    const onClickOutside = (e) => {
      if (createRef.current && !createRef.current.contains(e.target)) {
        setCreateOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClickOutside)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClickOutside)
    }
  }, [])

  const navItems = useMemo(
    () => [
      { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },

      { section: 'Website' },
      { to: '/admin/studio', label: 'Website Studio', icon: Palette },
      { to: '/admin/content', label: 'Pages & Content', icon: FileText },
      { to: '/admin/media', label: 'Media Library', icon: Image },
      { to: '/admin/coupons', label: 'Coupons & Offers', icon: TicketPercent },
      { to: '/admin/controls', label: 'Site Controls', icon: SlidersHorizontal },

      { section: 'Marketplace' },
      { to: '/admin/users', label: 'User Management', icon: Users, badge: stats?.users?.erasureRequested || 0 },
      { to: '/admin/queue', label: 'Moderation Queue', icon: Shield, badge: stats?.platform?.pendingListings ?? pendingCount },
      { to: '/admin/inventory', label: 'Product Inventory', icon: Box },
      { to: '/admin/listings', label: 'All Listings', icon: Store },
      { to: '/admin/registry', label: 'Brand Registry', icon: Building2 },
      { to: '/admin/auction', label: 'Daily Auction', icon: Crown, live: true },
      { to: '/admin/wallets', label: 'Token Wallets', icon: Wallet },

      { section: 'Orders & Growth' },
      { to: '/admin/orders', label: 'All Orders', icon: Package, badge: stats?.commerce?.placedOrders ?? openOrders },
      { to: '/admin/returns', label: 'Returns & Refunds', icon: RotateCcw, badge: stats?.commerce?.openReturns || 0 },
      { to: '/admin/leads', label: 'All Leads', icon: Inbox },
      { to: '/admin/services', label: 'Service Enquiries', icon: Briefcase, badge: stats?.platform?.openEnquiries ?? openEnquiries },
      { to: '/admin/support', label: 'Support & Grievances', icon: Headset, badge: stats?.platform?.openGrievances || 0 },
      { to: '/admin/course', label: 'Course Requests', icon: GraduationCap, badge: stats?.growth?.newCourseRequests || 0 },

      { section: 'Finance & System' },
      { to: '/admin/billing', label: 'Billing & Plans', icon: CreditCard },
      { to: '/admin/team', label: 'Team & Access', icon: UserCog },
      { to: '/admin/backups', label: 'Backups & Activity', icon: DatabaseBackup },
      { to: '/admin/settings', label: 'Settings', icon: Settings },
    ],
    [stats, pendingCount, openOrders, openEnquiries]
  )

  const linkItems = useMemo(() => navItems.filter((x) => x.to), [navItems])

  const activeItem = linkItems.find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
  )

  const searchMatches = useMemo(() => {
    const q = searchQ.trim().toLowerCase()
    if (!q) return linkItems.slice(0, 10)
    return linkItems.filter((x) => x.label.toLowerCase().includes(q) || x.to.toLowerCase().includes(q))
  }, [linkItems, searchQ])

  const handleGlobalRefresh = async () => {
    setRefreshing(true)
    try {
      await Promise.allSettled([loadStats(), typeof syncFromBackend === 'function' ? syncFromBackend() : Promise.resolve()])
      setRefreshTick((t) => t + 1)
      showToast('Admin data refreshed from MongoDB.', 'success')
    } finally {
      setRefreshing(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    showToast('Signed out of Admin Pro.', 'info')
    navigate('/')
  }

  const alertCount =
    (stats?.platform?.pendingListings || 0) +
    (stats?.platform?.openGrievances || 0) +
    (stats?.commerce?.placedOrders || 0) +
    (stats?.commerce?.openReturns || 0) +
    (stats?.platform?.openEnquiries || 0) +
    (stats?.growth?.newCourseRequests || 0) +
    (stats?.users?.erasureRequested || 0)

  const sys = stats?.system || { dbConnected: false, smtpConfigured: false, googleMode: 'disabled', uptimeSec: 0 }

  return (
    <div className="es-ap">
      <div
        className={`ap-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside className={`ap-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="ap-brand-row">
          <Link to="/admin" className="ap-brand-link" onClick={() => setSidebarOpen(false)}>
            <img src="/logo.png" alt="EarlyStage.in" width="19" height="30" />
            <span>
              EarlyStage<em>.in</em>
            </span>
          </Link>
          <button
            type="button"
            className="ap-close-btn"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={16} />
          </button>
        </div>

        <span className="ap-role-badge">
          <Shield size={12} aria-hidden="true" />
          Admin Pro Console
        </span>

        <nav className="ap-nav" aria-label="Admin Pro navigation">
          {navItems.map((item, idx) => {
            if (item.section) {
              return (
                <div key={`sec-${idx}`} className="ap-nav-section">
                  {item.section}
                </div>
              )
            }
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `ap-nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={16} strokeWidth={2} aria-hidden="true" />
                <span>{item.label}</span>
                {item.live && (
                  <span
                    className={`ap-sys-dot ${windowInfo.open ? '' : 'amber'}`}
                    style={{ marginLeft: 'auto' }}
                    aria-hidden="true"
                  />
                )}
                {!item.live && item.badge > 0 && <span className="ap-nav-count">{item.badge}</span>}
              </NavLink>
            )
          })}
        </nav>

        <div className="ap-sidebar-footer">
          <div className="ap-user-pill">
            <span className="ap-avatar">
              {user?.avatar ? (
                <img src={user.avatar} alt="" referrerPolicy="no-referrer" />
              ) : (
                (user?.name || 'A').charAt(0).toUpperCase()
              )}
            </span>
            <div className="ap-user-meta">
              <strong>{user?.name || 'Admin'}</strong>
              <span>{user?.email || 'Owner access'}</span>
            </div>
          </div>
          <button
            type="button"
            className="ap-btn ap-btn-danger ap-btn-sm"
            style={{ width: '100%' }}
            onClick={handleLogout}
          >
            <LogOut size={14} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="ap-main">
        <header className="ap-topbar">
          <div className="ap-topbar-left">
            <button
              type="button"
              className="ap-hamburger"
              aria-label="Open admin menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={18} />
            </button>
            <span className="ap-topbar-title">{activeItem?.label || 'Admin Pro'}</span>
            <button
              type="button"
              className="ap-search-trigger"
              onClick={() => {
                setSearchQ('')
                setModal('search')
              }}
              aria-label="Jump to section"
            >
              <Search size={15} aria-hidden="true" />
              <span>Search admin…</span>
              <kbd className="ap-kbd">Ctrl K</kbd>
            </button>
          </div>

          <div className="ap-topbar-right">
            <span className="ap-pill" style={{ padding: '6px 11px', fontVariantNumeric: 'tabular-nums' }}>
              <span className={`ap-sys-dot ${windowInfo.open ? '' : 'amber'}`} aria-hidden="true" />
              <span className="ap-topbar-store-label">{countdown.full}</span>
            </span>

            <button
              type="button"
              className="ap-icon-btn"
              title="Refresh live data"
              aria-label="Refresh live data"
              disabled={refreshing}
              onClick={handleGlobalRefresh}
            >
              <RefreshCw size={16} />
            </button>

            <button
              type="button"
              className="ap-icon-btn"
              title="System status"
              aria-label="System status"
              onClick={() => setModal('health')}
            >
              <Activity size={16} />
            </button>

            <button
              type="button"
              className="ap-icon-btn"
              title="Action queue alerts"
              aria-label="Action queue alerts"
              onClick={() => setModal('alerts')}
            >
              <Bell size={16} />
              {alertCount > 0 && <span className="ap-dot-badge" aria-hidden="true" />}
            </button>

            <div className="ap-create-wrap" ref={createRef}>
              <button
                type="button"
                className="ap-btn ap-btn-primary ap-btn-sm"
                onClick={() => setCreateOpen((o) => !o)}
              >
                <Plus size={15} aria-hidden="true" />
                <span className="ap-topbar-store-label">Create</span>
              </button>
              {createOpen && (
                <div className="ap-create-menu" role="menu">
                  <Link to="/admin/inventory?new=1" onClick={() => setCreateOpen(false)}>
                    <Box size={15} aria-hidden="true" /> Add Product SKU
                  </Link>
                  <Link to="/admin/coupons?new=1" onClick={() => setCreateOpen(false)}>
                    <TicketPercent size={15} aria-hidden="true" /> New Coupon
                  </Link>
                  <Link to="/admin/returns?new=1" onClick={() => setCreateOpen(false)}>
                    <RotateCcw size={15} aria-hidden="true" /> Create Return
                  </Link>
                  <Link to="/admin/studio" onClick={() => setCreateOpen(false)}>
                    <Palette size={15} aria-hidden="true" /> Edit Storefront
                  </Link>
                  <Link to="/admin/media" onClick={() => setCreateOpen(false)}>
                    <Image size={15} aria-hidden="true" /> Upload Image
                  </Link>
                </div>
              )}
            </div>

            <Link to="/" className="ap-btn ap-btn-sm">
              <span className="ap-topbar-store-label">Storefront</span>
              <ExternalLink size={14} aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="ap-content anim-in">
          <Outlet context={{ adminStats: stats, refreshAdminStats: loadStats, refreshTick }} />
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="ap-bottom-nav" aria-label="Admin quick navigation">
        <NavLink to="/admin" end className={({ isActive }) => `ap-bottom-link ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={19} aria-hidden="true" />
          <span>Overview</span>
        </NavLink>
        <NavLink to="/admin/queue" className={({ isActive }) => `ap-bottom-link ${isActive ? 'active' : ''}`}>
          <Shield size={19} aria-hidden="true" />
          <span>Queue</span>
        </NavLink>
        <NavLink to="/admin/orders" className={({ isActive }) => `ap-bottom-link ${isActive ? 'active' : ''}`}>
          <Package size={19} aria-hidden="true" />
          <span>Orders</span>
        </NavLink>
        <NavLink to="/admin/users" className={({ isActive }) => `ap-bottom-link ${isActive ? 'active' : ''}`}>
          <Users size={19} aria-hidden="true" />
          <span>Users</span>
        </NavLink>
        <button type="button" className="ap-bottom-link" onClick={() => setSidebarOpen(true)}>
          <Menu size={19} aria-hidden="true" />
          <span>Menu</span>
        </button>
      </nav>

      {/* Modals */}
      {modal === 'search' && (
        <div className="ap-modal-backdrop" onClick={() => setModal(null)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Quick navigation">
            <div className="ap-modal-head">
              <h2>Jump to admin section</h2>
              <button type="button" className="ap-icon-btn" onClick={() => setModal(null)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <div className="ap-field">
              <input
                type="search"
                autoFocus
                placeholder="Search pages, users, orders, brands, SKUs, coupons…"
                value={searchQ}
                onChange={(e) => {
                  const val = e.target.value
                  setSearchQ(val)
                  if (val.trim().length < 2) setLiveHits([])
                }}
              />
            </div>
            <div className="ap-need-list" style={{ maxHeight: 380, overflowY: 'auto' }}>
              {liveHits.length > 0 && (
                <>
                  <div className="ap-nav-section" style={{ margin: '6px 4px 2px' }}>Live MongoDB Records</div>
                  {liveHits.map((hit, idx) => (
                    <button
                      key={`live-${hit.group}-${idx}`}
                      type="button"
                      className="ap-need-item"
                      style={{ width: '100%', cursor: 'pointer', textAlign: 'left' }}
                      onClick={() => {
                        setModal(null)
                        navigate(hit.to)
                      }}
                    >
                      <span className="ap-pill violet">{hit.group}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong style={{ display: 'block', fontSize: 13 }}>{hit.title}</strong>
                        <span style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>{hit.sub}</span>
                      </div>
                    </button>
                  ))}
                  <div className="ap-nav-section" style={{ margin: '10px 4px 2px' }}>Sections</div>
                </>
              )}
              {searchMatches.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.to}
                    type="button"
                    className="ap-need-item"
                    style={{ width: '100%', cursor: 'pointer', textAlign: 'left' }}
                    onClick={() => {
                      setModal(null)
                      navigate(item.to)
                    }}
                  >
                    <span className="ap-glyph blue">
                      <Icon size={16} aria-hidden="true" />
                    </span>
                    <span>{item.label}</span>
                    {item.badge > 0 && <b>{item.badge}</b>}
                  </button>
                )
              })}
              {searchMatches.length === 0 && liveHits.length === 0 && (
                <p style={{ textAlign: 'center', color: 'var(--ap-muted)', padding: 18 }}>No matching sections or records.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {modal === 'alerts' && (
        <div className="ap-modal-backdrop" onClick={() => setModal(null)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Action queue alerts">
            <div className="ap-modal-head">
              <h2>Needs attention ({alertCount})</h2>
              <button type="button" className="ap-icon-btn" onClick={() => setModal(null)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <div className="ap-need-list">
              <Link to="/admin/queue" className="ap-need-item" onClick={() => setModal(null)}>
                <span className="ap-glyph gold"><Shield size={16} /></span>
                Pending brand launches
                <b>{stats?.platform?.pendingListings ?? pendingCount}</b>
              </Link>
              <Link to="/admin/orders" className="ap-need-item" onClick={() => setModal(null)}>
                <span className="ap-glyph violet"><Package size={16} /></span>
                Orders awaiting confirmation
                <b>{stats?.commerce?.placedOrders ?? openOrders}</b>
              </Link>
              <Link to="/admin/returns" className="ap-need-item" onClick={() => setModal(null)}>
                <span className="ap-glyph gold"><RotateCcw size={16} /></span>
                Returns &amp; refunds pending
                <b>{stats?.commerce?.openReturns || 0}</b>
              </Link>
              <Link to="/admin/support" className="ap-need-item" onClick={() => setModal(null)}>
                <span className="ap-glyph red"><Headset size={16} /></span>
                Open grievances &amp; escalations
                <b>{stats?.platform?.openGrievances || 0}</b>
              </Link>
              <Link to="/admin/services" className="ap-need-item" onClick={() => setModal(null)}>
                <span className="ap-glyph blue"><Briefcase size={16} /></span>
                Pending service quotes
                <b>{stats?.platform?.openEnquiries ?? openEnquiries}</b>
              </Link>
              <Link to="/admin/course" className="ap-need-item" onClick={() => setModal(null)}>
                <span className="ap-glyph green"><GraduationCap size={16} /></span>
                New course requests
                <b>{stats?.growth?.newCourseRequests || 0}</b>
              </Link>
              <Link to="/admin/users" className="ap-need-item" onClick={() => setModal(null)}>
                <span className="ap-glyph red"><Users size={16} /></span>
                DPDP erasure requests
                <b>{stats?.users?.erasureRequested || 0}</b>
              </Link>
            </div>
          </div>
        </div>
      )}

      {modal === 'health' && (
        <div className="ap-modal-backdrop" onClick={() => setModal(null)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="System health">
            <div className="ap-modal-head">
              <h2>System health</h2>
              <button type="button" className="ap-icon-btn" onClick={() => setModal(null)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <div className="ap-need-list">
              <div className="ap-need-item">
                <span className={`ap-sys-dot ${sys.dbConnected ? '' : 'red'}`} />
                MongoDB Atlas
                <b>{sys.dbConnected ? 'Connected' : 'Offline'}</b>
              </div>
              <div className="ap-need-item">
                <span className={`ap-sys-dot ${sys.smtpConfigured ? '' : 'amber'}`} />
                SMTP Transactional Mail
                <b>{sys.smtpConfigured ? 'Configured' : 'Preview'}</b>
              </div>
              <div className="ap-need-item">
                <span className={`ap-sys-dot ${sys.googleMode !== 'disabled' ? '' : 'amber'}`} />
                Google OAuth
                <b>{sys.googleMode}</b>
              </div>
              <div className="ap-need-item">
                <span className={`ap-sys-dot ${windowInfo.open ? '' : 'amber'}`} />
                Daily Auction Clock (IST)
                <b>{windowInfo.open ? 'Open' : 'Between rounds'}</b>
              </div>
              <div className="ap-need-item">
                <span className="ap-sys-dot" />
                Node Server Uptime
                <b>{Math.floor((sys.uptimeSec || 0) / 60)} min</b>
              </div>
            </div>
          </div>
        </div>
      )}

      <ToastContainer />
      <ConfirmModal />
    </div>
  )
}
