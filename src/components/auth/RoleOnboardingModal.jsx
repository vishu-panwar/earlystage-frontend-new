import { ArrowRight, Check, ShoppingBag, Sparkles, Store } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMarketplace } from '../../hooks/useMarketplace'
import { useAuth } from '../../hooks/useAuth'
import { getPortalHome } from '../../utils/portalPaths'

export function RoleOnboardingModal() {
  const { user, needsRoleSelection, assignRole } = useAuth()
  const { showToast, syncFromBackend } = useMarketplace()
  const navigate = useNavigate()
  const [selected, setSelected] = useState('brand')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  if (!needsRoleSelection || !user) return null

  const firstName = (user.name || 'there').split(' ')[0]

  const handleConfirm = async () => {
    setSaving(true)
    setError('')
    try {
      const updated = await assignRole(selected)
      await syncFromBackend?.()
      showToast(
        updated.role === 'brand'
          ? 'Brand Portal activated! Submit your first product.'
          : 'Customer Portal activated! Start saving your favourites.',
        'success'
      )
      navigate(getPortalHome(updated.role), { replace: true })
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save your role. Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="role-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="role-modal-title"
    >
      <div className="role-modal">
        <div className="role-modal-head">
          <span className="kicker" style={{ marginBottom: 4 }}>
            <Sparkles size={13} aria-hidden="true" /> Almost there
          </span>
          <h2 id="role-modal-title">Welcome, {firstName}!</h2>
          <p>
            Choose how you’ll use EarlyStage.in so we can assign the right
            portal and features for your account.
          </p>
        </div>

        <div className="role-options-grid" role="radiogroup" aria-label="Account role">
          <button
            type="button"
            role="radio"
            aria-checked={selected === 'brand'}
            className={`role-option-card ${selected === 'brand' ? 'selected' : ''}`}
            onClick={() => setSelected('brand')}
          >
            <span className="role-option-check" aria-hidden="true">
              {selected === 'brand' && <Check size={14} strokeWidth={3} />}
            </span>
            <div className="role-option-icon" aria-hidden="true">
              <Store size={22} />
            </div>
            <div>
              <h3>I’m a Brand / Founder</h3>
              <p style={{ fontSize: 13.5, marginTop: 4 }}>
                Launch products and compete for top daily spots.
              </p>
            </div>
            <ul>
              <li>
                <Check size={14} color="var(--blue)" aria-hidden="true" />
                Create native or embedded brand pages
              </li>
              <li>
                <Check size={14} color="var(--blue)" aria-hidden="true" />
                Bid in the 9 AM – 4 PM IST auction
              </li>
              <li>
                <Check size={14} color="var(--blue)" aria-hidden="true" />
                Manage incoming customer leads
              </li>
            </ul>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={selected === 'customer'}
            className={`role-option-card customer ${selected === 'customer' ? 'selected' : ''}`}
            onClick={() => setSelected('customer')}
          >
            <span className="role-option-check" aria-hidden="true">
              {selected === 'customer' && <Check size={14} strokeWidth={3} />}
            </span>
            <div className="role-option-icon customer" aria-hidden="true">
              <ShoppingBag size={22} />
            </div>
            <div>
              <h3>I’m a Customer</h3>
              <p style={{ fontSize: 13.5, marginTop: 4 }}>
                Discover and follow India’s newest brands early.
              </p>
            </div>
            <ul>
              <li>
                <Check size={14} color="var(--green)" aria-hidden="true" />
                Save favourite drops to your collection
              </li>
              <li>
                <Check size={14} color="var(--green)" aria-hidden="true" />
                Send early interest notes to founders
              </li>
              <li>
                <Check size={14} color="var(--green)" aria-hidden="true" />
                Track all requests in your portal
              </li>
            </ul>
          </button>
        </div>

        {error && (
          <div className="auth-alert" style={{ marginBottom: 16 }}>
            {error}
          </div>
        )}

        <button
          type="button"
          className="btn btn-lg"
          style={{ width: '100%' }}
          disabled={saving}
          onClick={handleConfirm}
        >
          {saving
            ? 'Setting up your portal…'
            : selected === 'brand'
              ? 'Continue to Brand Portal'
              : 'Continue to Customer Portal'}
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
