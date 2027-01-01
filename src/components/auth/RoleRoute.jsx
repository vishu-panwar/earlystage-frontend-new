import { ShieldAlert } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { RoleOnboardingModal } from './RoleOnboardingModal'

export function RoleRoute({ children, allow = [] }) {
  const { user, authLoading } = useAuth()
  const location = useLocation()

  if (authLoading) {
    return (
      <div className="role-gate-panel">
        <p>Loading your portal…</p>
      </div>
    )
  }

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?next=${next}`} replace />
  }

  // When user hasn't picked a role yet, show RoleOnboardingModal instead of blank screen
  if (!user.role) {
    return (
      <div className="role-gate-panel">
        <p>Choose your account role to open your portal…</p>
        <RoleOnboardingModal />
      </div>
    )
  }

  if (allow.length > 0 && !allow.includes(user.role)) {
    const isCustomer = user.role === 'customer'
    return (
      <div className="role-gate-panel anim-in">
        <div className="empty-icon" aria-hidden="true">
          <ShieldAlert size={24} />
        </div>
        <h2>
          {isCustomer ? 'Brand Portal Feature' : 'Customer Portal Feature'}
        </h2>
        <p style={{ maxWidth: '42ch' }}>
          You’re signed in as a{' '}
          <strong>{isCustomer ? 'Customer' : 'Brand / Founder'}</strong>. This
          page is reserved for{' '}
          <strong>{allow.join(' / ')}</strong> accounts.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
          <Link to={isCustomer ? '/customer' : '/brand'} className="btn btn-sm">
            Go to my portal
          </Link>
          <Link to="/" className="btn btn-secondary btn-sm">
            Browse drops
          </Link>
        </div>
      </div>
    )
  }

  return children
}
