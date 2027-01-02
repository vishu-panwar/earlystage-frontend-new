import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useSiteConfig } from '../../context/siteConfigStore'
import { RoleOnboardingModal } from '../auth/RoleOnboardingModal'
import { ConfirmModal } from '../common/ConfirmModal'
import { ToastContainer } from '../common/ToastContainer'
import { Footer } from './Footer'
import { Header } from './Header'

export function Layout() {
  const { pathname, hash } = useLocation()
  const { site, rules, themes } = useSiteConfig()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])

  const bannerBg = (site?.theme && themes?.[site.theme]) || '#205bef'

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {rules?.maintenanceMode && (
        <div
          role="alert"
          style={{
            background: '#fff1c2',
            color: '#6b4500',
            textAlign: 'center',
            padding: '9px 16px',
            fontSize: 13,
            fontWeight: 680,
            borderBottom: '1px solid #f0d78c',
          }}
        >
          {rules.maintenanceMessage || 'Scheduled maintenance in progress — browsing stays open while checkout is temporarily paused.'}
          {rules.maintenanceEta ? ` · Expected back: ${rules.maintenanceEta}` : ''}
        </div>
      )}
      {site?.showNotice && site?.notice && (
        <div
          style={{
            background: bannerBg,
            color: '#fff',
            textAlign: 'center',
            padding: '8px 16px',
            fontSize: 12.5,
            fontWeight: 660,
          }}
        >
          {site.notice}
        </div>
      )}
      <Header />
      <main id="main" className="wrap main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <ToastContainer />
      <ConfirmModal />
      <RoleOnboardingModal />
    </>
  )
}
