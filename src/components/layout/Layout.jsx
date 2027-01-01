import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { RoleOnboardingModal } from '../auth/RoleOnboardingModal'
import { ConfirmModal } from '../common/ConfirmModal'
import { ToastContainer } from '../common/ToastContainer'
import { Footer } from './Footer'
import { Header } from './Header'

export function Layout() {
  const { pathname, hash } = useLocation()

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

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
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
