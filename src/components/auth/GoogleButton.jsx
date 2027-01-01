import { X } from 'lucide-react'
import { useState } from 'react'
import { getAuthConfigApi } from '../../api/authApi'
import { AUTH_TOKEN_KEY } from '../../api/axios'
import { useAuth } from '../../hooks/useAuth'

function GoogleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
      />
    </svg>
  )
}

export function GoogleButton({ label = 'Continue with Google', onSuccess, onError }) {
  const { authConfig, loginWithGoogle } = useAuth()
  const [modalOpen, setModalOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [devEmail, setDevEmail] = useState('')
  const [devName, setDevName] = useState('')
  const [modalError, setModalError] = useState('')

  const redirectToGoogleStart = (cfg) => {
    try {
      window.localStorage.removeItem(AUTH_TOKEN_KEY)
    } catch {
      // Ignore storage access errors
    }
    let startUrl = '/api/auth/google/start'
    if (cfg.googleCallbackUrl) {
      try {
        const cb = new URL(cfg.googleCallbackUrl)
        startUrl = `${cb.origin}/api/auth/google/start`
      } catch {
        const apiBase = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '')
        startUrl = `${apiBase}/auth/google/start`
      }
    }
    window.location.href = startUrl
  }

  const handleClick = async () => {
    setModalError('')
    let cfg = authConfig
    if (cfg.googleOAuthMode === 'loading') {
      setLoading(true)
      try {
        cfg = await getAuthConfigApi()
      } catch {
        setLoading(false)
        onError?.('Could not reach the authentication server. Please try again.')
        return
      }
      setLoading(false)
    }
    // 1. Live Google OAuth 2.0 Server-Side Authorization Code Flow
    if (cfg.googleOAuthMode === 'redirect') {
      redirectToGoogleStart(cfg)
      return
    }
    // 2. Open clean Google Account Picker popup (local dev preview + live setup guide)
    setModalOpen(true)
  }

  const submitDevAccount = async (email, name) => {
    setLoading(true)
    setModalError('')
    try {
      const user = await loginWithGoogle({
        devGoogleEmail: email.trim(),
        devGoogleName: name.trim(),
      })
      setModalOpen(false)
      onSuccess?.(user)
    } catch (err) {
      const msg = err.response?.data?.error || 'Google sign-in failed.'
      setModalError(msg)
      onError?.(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className="google-btn"
        disabled={loading}
        onClick={handleClick}
      >
        <GoogleIcon />
        <span>{loading ? 'Connecting to Google…' : label}</span>
      </button>

      {modalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="google-oauth-title"
          onClick={() => setModalOpen(false)}
        >
          <div className="oauth-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <div className="oauth-modal-head" style={{ marginBottom: 0 }}>
                <GoogleIcon size={26} />
                <div>
                  <h3 id="google-oauth-title">Sign in with Google</h3>
                  <p>to continue to EarlyStage.in</p>
                </div>
              </div>
              <button
                type="button"
                className="btn-ghost"
                style={{ padding: 6, borderRadius: '50%' }}
                aria-label="Close"
                onClick={() => setModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            {authConfig.devGoogleEnabled ? (
              <>
                <p style={{ fontSize: 13, color: 'var(--gray)', marginBottom: 12 }}>
                  Local OAuth preview is active because <code>GOOGLE_CLIENT_ID</code>{' '}
                  &amp; <code>GOOGLE_CLIENT_SECRET</code> aren’t added to backend{' '}
                  <code>.env</code> yet. Enter any Gmail/Google account to test
                  the full Google → Role Popup → Portal flow:
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    submitDevAccount(devEmail, devName)
                  }}
                  style={{ display: 'grid', gap: 10 }}
                >
                  <input
                    type="text"
                    placeholder="Full name (e.g. Rohan Mehta)"
                    value={devName}
                    onChange={(e) => setDevName(e.target.value)}
                  />
                  <input
                    type="email"
                    required
                    placeholder="yourname@gmail.com"
                    value={devEmail}
                    onChange={(e) => setDevEmail(e.target.value)}
                  />

                  {modalError && (
                    <div className="auth-alert">{modalError}</div>
                  )}

                  <button
                    type="submit"
                    className="btn"
                    disabled={loading}
                    style={{ width: '100%', marginTop: 4 }}
                  >
                    {loading ? 'Signing in…' : 'Continue with this Google account'}
                  </button>
                </form>

                <div style={{ marginTop: 12 }}>
                  <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>
                    Or quick-pick a dev test account:
                  </p>
                  <button
                    type="button"
                    className="oauth-account-btn"
                    disabled={loading}
                    onClick={() => submitDevAccount('founder.demo@gmail.com', 'Rohan Mehta')}
                  >
                    <span className="user-avatar" style={{ width: 32, height: 32, fontSize: 13 }}>R</span>
                    <div>
                      <strong style={{ display: 'block', fontSize: 13.5 }}>Rohan Mehta</strong>
                      <span style={{ fontSize: 12, color: 'var(--muted)' }}>founder.demo@gmail.com</span>
                    </div>
                  </button>
                </div>
              </>
            ) : (
              <div className="auth-alert">
                Google OAuth credentials are not configured on the server yet.
              </div>
            )}

            <details className="oauth-setup-details">
              <summary style={{ cursor: 'pointer', fontWeight: 700, color: 'var(--ink)' }}>
                How to connect real Google Cloud OAuth
              </summary>
              <div style={{ marginTop: 8, display: 'grid', gap: 6 }}>
                <span>1. Open Google Cloud Console → APIs &amp; Services → Credentials → Create OAuth 2.0 Client ID (Web app).</span>
                <span>
                  2. Add Authorized Redirect URI:{' '}
                  <code>{authConfig.googleCallbackUrl || 'http://localhost:5000/api/auth/google/callback'}</code>
                </span>
                <span>
                  3. Paste <code>GOOGLE_CLIENT_ID</code> &amp; <code>GOOGLE_CLIENT_SECRET</code> in{' '}
                  <code>earlystage backend/.env</code> and restart backend.
                </span>
              </div>
            </details>
          </div>
        </div>
      )}
    </>
  )
}
