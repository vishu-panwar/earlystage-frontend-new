import {
  Briefcase,
  Building2,
  ClipboardList,
  Clock,
  CreditCard,
  Crown,
  ExternalLink,
  GraduationCap,
  Headset,
  Heart,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Store,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ConfirmModal } from '../common/ConfirmModal'
import { ToastContainer } from '../common/ToastContainer'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'
import { useMarketplace } from '../../hooks/useMarketplace'
import { useServices } from '../../hooks/useServices'
import { formatClockCountdown } from '../../utils/helpers'

export function PortalLayout({ portalRole = 'brand' }) {
  const { user, logout } = useAuth()
  const {
    now,
    windowInfo,
    applications,
    interests,
    savedIds,
    showToast,
  } = useMarketplace()
  const { enquiries } = useServices()
  const { cartCount, customerOrders, brandOrders } = useCart()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const countdown = formatClockCountdown(now)
  const pendingCount = applications.filter((a) => a.status === 'Pending').length
  const leadsCount = interests.filter((i) => (i.status || 'New') === 'New').length
  const pendingEnquiries = enquiries.filter((e) => e.status === 'Requested').length
  const newBrandOrders = brandOrders.filter((o) => o.status === 'Placed').length

  const navConfig =
    portalRole === 'brand'
      ? {
          badge: 'Brand Portal',
          icon: Store,
          themeClass: 'theme-brand',
          items: [
            { to: '/brand', label: 'Overview', icon: LayoutDashboard, end: true },
            { to: '/brand/listings', label: 'My Brands', icon: Store, badge: applications.length || 0 },
            { to: '/brand/launch', label: 'Launch Product', icon: Plus },
            { to: '/brand/registry', label: 'Brand Page', icon: Store },
            { to: '/brand/auction', label: 'Daily Auction', icon: Crown, live: true },
            { to: '/brand/wallet', label: 'Token Wallet', icon: Wallet, badge: user?.tokenBalance > 0 ? Number(user.tokenBalance).toLocaleString('en-IN') : 0 },
            { to: '/brand/orders', label: 'Orders', icon: Package, badge: newBrandOrders || 0 },
            { to: '/brand/leads', label: 'Lead Inbox', icon: Inbox, badge: leadsCount || 0 },
            { section: 'Growth Services' },
            { to: '/brand/services', label: 'Services', icon: Briefcase },
            { to: '/brand/service-requests', label: 'Service Requests', icon: ClipboardList, badge: enquiries.length || 0 },
            { section: 'Account' },
            { to: '/brand/profile', label: 'Brand Profile', icon: Building2 },
            { to: '/brand/billing', label: 'Payments & Billing', icon: CreditCard },
            { to: '/brand/settings', label: 'Settings', icon: Settings },
          ],
        }
      : portalRole === 'admin'
        ? {
            badge: 'Admin Portal',
            icon: Shield,
            themeClass: 'theme-admin',
            items: [
              { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
              { to: '/admin/users', label: 'User Management', icon: Users },
              { section: 'Marketplace' },
              { to: '/admin/queue', label: 'Moderation Queue', icon: Shield, badge: pendingCount || 0 },
              { to: '/admin/listings', label: 'All Listings', icon: Store },
              { to: '/admin/registry', label: 'Brand Registry', icon: Building2 },
              { to: '/admin/auction', label: 'Daily Auction', icon: Crown, live: true },
              { to: '/admin/wallets', label: 'Token Wallets', icon: Wallet },
              { section: 'Orders & Leads' },
              { to: '/admin/orders', label: 'All Orders', icon: Package, badge: newBrandOrders || 0 },
              { to: '/admin/leads', label: 'All Leads', icon: Inbox },
              { section: 'Growth & Services' },
              { to: '/admin/services', label: 'Service Enquiries', icon: Briefcase, badge: pendingEnquiries || 0 },
              { to: '/admin/support', label: 'Support & Grievances', icon: Headset },
              { to: '/admin/course', label: 'Course Requests', icon: GraduationCap },
              { section: 'Finance & System' },
              { to: '/admin/billing', label: 'Billing & Plans', icon: CreditCard },
              { to: '/admin/settings', label: 'Settings', icon: Settings },
            ],
          }
        : {
            badge: 'Customer Portal',
            icon: ShoppingBag,
            themeClass: 'theme-customer',
            items: [
              { to: '/customer', label: 'Overview', icon: LayoutDashboard, end: true },
              { to: '/customer/discover', label: 'Discover Drops', icon: Search },
              { to: '/customer/saved', label: 'Saved Brands', icon: Heart, badge: savedIds.length || 0 },
              { to: '/customer/ending', label: 'Ending Soon', icon: Clock },
              { section: 'Shopping' },
              { to: '/customer/cart', label: 'My Cart', icon: ShoppingCart, badge: cartCount || 0 },
              { to: '/customer/orders', label: 'My Orders', icon: Package, badge: customerOrders.length || 0 },
              { to: '/customer/requests', label: 'My Requests', icon: Inbox, badge: interests.length || 0 },
              { section: 'Account' },
              { to: '/customer/billing', label: 'Payments & Billing', icon: CreditCard },
              { to: '/customer/settings', label: 'Settings', icon: Settings },
            ],
          }

  const RoleIcon = navConfig.icon
  const activeItem = navConfig.items.find((item) => {
    if (!item.to) return false
    if (item.end) return location.pathname === item.to
    return location.pathname.startsWith(item.to)
  })

  const handleLogout = async () => {
    await logout()
    showToast('Signed out successfully.', 'info')
    navigate('/')
  }

  return (
    <div className={`portal-shell ${navConfig.themeClass}`}>
      <div
        className={`portal-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* Fixed Sidebar */}
      <aside className={`portal-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="portal-brand">
          <Link to="/" className="portal-brand-link" onClick={() => setSidebarOpen(false)}>
            <img src="/logo.png" alt="EarlyStage.in" width="19" height="30" />
            <span>
              EarlyStage<em>.in</em>
            </span>
          </Link>
          <button
            type="button"
            className="portal-close-sidebar"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={16} />
          </button>
        </div>

        <span className="portal-role-pill">
          <RoleIcon size={12} aria-hidden="true" />
          {navConfig.badge}
        </span>

        <nav className="portal-nav" aria-label={`${navConfig.badge} navigation`}>
          {navConfig.items.map((item, idx) => {
            if (item.section) {
              return (
                <div key={`sec-${idx}`} className="portal-nav-section">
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
                className={({ isActive }) =>
                  `portal-nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={17} strokeWidth={2} aria-hidden="true" />
                <span>{item.label}</span>
                {item.live && (
                  <span
                    className={`live-dot ${windowInfo.open ? '' : 'amber'}`}
                    style={{ marginLeft: 'auto' }}
                    aria-hidden="true"
                  />
                )}
                {!item.live && (typeof item.badge === 'string' ? true : item.badge > 0) && (
                  <span className="portal-nav-badge">{item.badge}</span>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className="portal-sidebar-footer">
          <div className="portal-user-card">
            <span className={`user-avatar ${portalRole}`}>
              {user?.avatar ? (
                <img src={user.avatar} alt="" referrerPolicy="no-referrer" />
              ) : (
                (user?.name || 'U').charAt(0).toUpperCase()
              )}
            </span>
            <div className="portal-user-meta">
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={handleLogout}
          >
            <LogOut size={15} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="portal-main">
        <header className="portal-topbar">
          <div className="portal-topbar-left">
            <button
              type="button"
              className="portal-mobile-toggle"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={18} />
            </button>
            <span className="portal-topbar-title">
              {activeItem?.label || navConfig.badge}
            </span>
          </div>

          <div className="portal-topbar-right">
            <span className="badge badge-neutral mono-num" style={{ padding: '6px 12px' }}>
              <span
                className={`live-dot ${windowInfo.open ? '' : 'amber'}`}
                aria-hidden="true"
              />
              {countdown.full}
            </span>
            <Link to="/" className="btn btn-secondary btn-sm">
              <span className="portal-topbar-store-label">Storefront</span>
              <ExternalLink size={14} aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="portal-content anim-in">
          <Outlet />
        </main>
      </div>

      <ToastContainer />
      <ConfirmModal />
    </div>
  )
}
