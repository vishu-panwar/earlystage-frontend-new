import {
  ChevronDown,
  Crown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Store,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { getPortalHome } from '../../utils/portalPaths'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'
import { useMarketplace } from '../../hooks/useMarketplace'

export function Header() {
  const { savedIds, showToast } = useMarketplace()
  const { user, logout } = useAuth()
  const { cartCount } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const userMenuRef = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!userMenuOpen) return undefined
    const onPointerDown = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false)
      }
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setUserMenuOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [userMenuOpen])

  const closeMenus = () => {
    setMenuOpen(false)
    setUserMenuOpen(false)
  }

  const handleLogout = async () => {
    await logout()
    closeMenus()
    showToast('Signed out successfully.', 'info')
    navigate('/')
  }

  const savedCount = savedIds.length
  const roleLabel =
    user?.role === 'brand'
      ? 'Brand'
      : user?.role === 'customer'
        ? 'Customer'
        : user?.role === 'admin'
          ? 'Admin'
          : 'New'

  const portalHome = getPortalHome(user?.role)

  const navItems = [
    { to: '/', label: 'Discover', end: true },
    { to: '/ending', label: 'Ending soon' },
    { to: '/registry', label: 'Brands' },
    { to: '/brand-map', label: 'Map' },
    { to: '/services', label: 'Services' },
    { to: '/course', label: 'Course' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ]

  return (
    <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="wrap nav-bar">
        <Link
          to="/"
          className="brand-mark"
          aria-label="EarlyStage.in home"
          onClick={closeMenus}
        >
          <img src="/logo.png" alt="EarlyStage.in" width="23" height="36" />
          <span>
            EarlyStage<em>.in</em>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <div className="desktop-actions">
            {(!user || user.role === 'customer' || user.role === 'admin') && (
              <>
                <NavLink
                  to={user ? '/customer/saved' : '/login?next=/customer/saved'}
                  aria-label={`Saved brands (${savedCount})`}
                  className={({ isActive }) =>
                    `saved-link ${isActive ? 'active' : ''}`
                  }
                  onClick={closeMenus}
                >
                  <Heart
                    size={18}
                    strokeWidth={2}
                    fill={location.pathname.endsWith('/saved') ? 'currentColor' : 'none'}
                  />
                  {savedCount > 0 && (
                    <span className="saved-count-pill">{savedCount}</span>
                  )}
                </NavLink>
                <NavLink
                  to={user ? '/customer/cart' : '/login?next=/customer/cart'}
                  aria-label={`Cart (${cartCount})`}
                  className={({ isActive }) =>
                    `saved-link ${isActive ? 'active' : ''}`
                  }
                  onClick={closeMenus}
                >
                  <ShoppingCart size={18} strokeWidth={2} aria-hidden="true" />
                  {cartCount > 0 && (
                    <span className="saved-count-pill">{cartCount}</span>
                  )}
                </NavLink>
              </>
            )}

            {!user ? (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm" onClick={closeMenus}>
                  Log in
                </Link>
                <Link to="/signup" className="btn btn-sm" onClick={closeMenus}>
                  Sign up
                </Link>
              </>
            ) : (
              <>
                {(user.role === 'brand' || user.role === 'admin') && (
                  <Link to={portalHome} className="btn btn-sm" onClick={closeMenus}>
                    <LayoutDashboard size={15} strokeWidth={2.2} aria-hidden="true" />
                    <span className="nav-cta-label">Dashboard</span>
                  </Link>
                )}

                <div className="user-menu" ref={userMenuRef}>
                  <button
                    type="button"
                    className="user-chip"
                    aria-haspopup="menu"
                    aria-expanded={userMenuOpen}
                    onClick={() => setUserMenuOpen((v) => !v)}
                  >
                    <span className={`user-avatar ${user.role || ''}`}>
                      {user.avatar ? (
                        <img src={user.avatar} alt="" referrerPolicy="no-referrer" />
                      ) : (
                        (user.name || 'U').charAt(0).toUpperCase()
                      )}
                    </span>
                    <span className="user-chip-name">
                      {(user.name || 'Account').split(' ')[0]}
                    </span>
                    <ChevronDown size={14} className="user-chip-name" aria-hidden="true" />
                  </button>

                  {userMenuOpen && (
                    <div className="user-dropdown" role="menu">
                      <div className="user-dropdown-head">
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                        <span
                          className={`badge ${user.role === 'customer' ? 'badge-green' : user.role === 'admin' ? 'badge-amber' : ''}`}
                          style={{ marginTop: 8, display: 'inline-flex', width: 'fit-content' }}
                        >
                          {user.role === 'brand' ? (
                            <Store size={11} aria-hidden="true" />
                          ) : user.role === 'customer' ? (
                            <ShoppingBag size={11} aria-hidden="true" />
                          ) : (
                            <Crown size={11} aria-hidden="true" />
                          )}
                          {roleLabel} portal
                        </span>
                      </div>

                      <Link
                        to={portalHome}
                        className="user-dropdown-item"
                        role="menuitem"
                        onClick={closeMenus}
                      >
                        <LayoutDashboard size={16} aria-hidden="true" />
                        Open {roleLabel} Dashboard
                      </Link>

                      {(user.role === 'brand' || user.role === 'admin') && (
                        <>
                          <Link
                            to="/brand/launch"
                            className="user-dropdown-item"
                            role="menuitem"
                            onClick={closeMenus}
                          >
                            <Plus size={16} aria-hidden="true" />
                            Launch product
                          </Link>
                          <Link
                            to="/brand/auction"
                            className="user-dropdown-item"
                            role="menuitem"
                            onClick={closeMenus}
                          >
                            <Crown size={16} aria-hidden="true" />
                            Auction console
                          </Link>
                        </>
                      )}

                      {(user.role === 'customer' || user.role === 'admin') && (
                        <Link
                          to="/customer/saved"
                          className="user-dropdown-item"
                          role="menuitem"
                          onClick={closeMenus}
                        >
                          <Heart size={16} aria-hidden="true" />
                          Saved brands ({savedCount})
                        </Link>
                      )}

                      <button
                        type="button"
                        className="user-dropdown-item danger"
                        role="menuitem"
                        onClick={handleLogout}
                      >
                        <LogOut size={16} aria-hidden="true" />
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {user && (
            <div className="mobile-user-actions">
              <Link
                to={portalHome}
                className="mobile-dash-btn"
                aria-label={`Open ${roleLabel} Dashboard`}
                onClick={closeMenus}
              >
                <LayoutDashboard size={18} strokeWidth={2.2} aria-hidden="true" />
              </Link>
              <Link
                to={user.role === 'brand' ? '/brand/settings' : user.role === 'customer' ? '/customer/settings' : '/admin/settings'}
                className={`user-avatar mobile-avatar-btn ${user.role || ''}`}
                aria-label="Account settings"
                onClick={closeMenus}
              >
                {user.avatar ? (
                  <img src={user.avatar} alt="" referrerPolicy="no-referrer" />
                ) : (
                  (user.name || 'U').charAt(0).toUpperCase()
                )}
              </Link>
            </div>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <nav
        className={`mobile-drawer ${menuOpen ? 'open' : ''}`}
        aria-label="Mobile navigation"
      >
        {user && (
          <div className="mobile-drawer-account-top">
            <span className={`user-avatar ${user.role || ''}`}>
              {user.avatar ? (
                <img src={user.avatar} alt="" referrerPolicy="no-referrer" />
              ) : (
                (user.name || 'U').charAt(0).toUpperCase()
              )}
            </span>
            <div className="mobile-account-meta">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
            <span
              className={`badge ${user.role === 'customer' ? 'badge-green' : user.role === 'admin' ? 'badge-amber' : ''}`}
            >
              {roleLabel}
            </span>
          </div>
        )}

        <div className="mobile-drawer-links">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeMenus}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="mobile-drawer-divider" aria-hidden="true" />

        {(!user || user.role === 'customer' || user.role === 'admin') && (
          <div className="mobile-drawer-quick">
            <NavLink
              to={user ? '/customer/saved' : '/login?next=/customer/saved'}
              onClick={closeMenus}
              className={({ isActive }) => `mobile-quick-link ${isActive ? 'active' : ''}`}
            >
              <Heart
                size={17}
                strokeWidth={2}
                fill={location.pathname.endsWith('/saved') ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>Saved</span>
              {savedCount > 0 && <span className="saved-count-pill">{savedCount}</span>}
            </NavLink>
            <NavLink
              to={user ? '/customer/cart' : '/login?next=/customer/cart'}
              onClick={closeMenus}
              className={({ isActive }) => `mobile-quick-link ${isActive ? 'active' : ''}`}
            >
              <ShoppingCart size={17} strokeWidth={2} aria-hidden="true" />
              <span>Cart</span>
              {cartCount > 0 && <span className="saved-count-pill">{cartCount}</span>}
            </NavLink>
          </div>
        )}

        {!user ? (
          <div className="mobile-drawer-auth">
            <Link to="/login" className="btn btn-secondary btn-sm" onClick={closeMenus}>
              Log in
            </Link>
            <Link to="/signup" className="btn btn-sm" onClick={closeMenus}>
              Sign up
            </Link>
          </div>
        ) : (
          <div className="mobile-drawer-account">
            <Link to={portalHome} className="btn btn-sm" onClick={closeMenus}>
              <LayoutDashboard size={15} aria-hidden="true" />
              Open {roleLabel} Dashboard
            </Link>

            {(user.role === 'brand' || user.role === 'admin') && (
              <div className="mobile-drawer-quick">
                <Link to="/brand/launch" className="mobile-quick-link" onClick={closeMenus}>
                  <Plus size={16} aria-hidden="true" />
                  <span>Launch product</span>
                </Link>
                <Link to="/brand/auction" className="mobile-quick-link" onClick={closeMenus}>
                  <Crown size={16} aria-hidden="true" />
                  <span>Auction</span>
                </Link>
              </div>
            )}

            <button type="button" className="btn btn-danger btn-sm" onClick={handleLogout}>
              <LogOut size={15} aria-hidden="true" />
              Sign out
            </button>
          </div>
        )}
      </nav>
    </header>
  )
}
