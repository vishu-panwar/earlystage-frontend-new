import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { exchangeOAuthHandoffApi } from '../api/authApi'
import { AUTH_TOKEN_KEY } from '../api/axios'
import { useAuth } from '../hooks/useAuth'
import { useMarketplace } from '../hooks/useMarketplace'
import { getPortalHome } from '../utils/portalPaths'

export function AuthCallbackPage() {
  const { applySession, setSessionUser } = useAuth()
  const { syncFromBackend, showToast } = useMarketplace()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const ranRef = useRef(false)
  const [statusText, setStatusText] = useState('Finishing Google sign-in…')

  useEffect(() => {
    // Guard against React StrictMode double-consuming single-use handoff code
    if (ranRef.current) return
    ranRef.current = true

    const handoff = params.get('handoff') || ''

    const completeLogin = async () => {
      try {
        let user = null
        if (handoff) {
          const res = await exchangeOAuthHandoffApi(handoff)
          if (res?.token && res?.user) {
            applySession(res.token, res.user)
            user = res.user
          }
        } else {
          // Fallback: cookie-only /auth/me check (ignores any stale localStorage token)
          const apiBase = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '')
          const resp = await fetch(`${apiBase}/auth/me`, {
            credentials: 'include',
            cache: 'no-store',
          })
          const data = await resp.json()
          if (data?.user) {
            setSessionUser(data.user)
            user = data.user
          }
        }

        if (!user) {
          try {
            window.localStorage.removeItem(AUTH_TOKEN_KEY)
          } catch {
            // ignore
          }
          navigate(
            `/login?error=${encodeURIComponent('Google sign-in could not be completed. Please try again.')}`,
            { replace: true }
          )
          return
        }

        setStatusText('Opening your EarlyStage portal…')
        try {
          await syncFromBackend?.()
        } catch {
          // Do not block portal redirect if secondary sync hiccups
        }

        if (!user.role) {
          navigate('/', { replace: true }) // RoleOnboardingModal opens automatically
          return
        }

        showToast(`Welcome back, ${(user.name || 'there').split(' ')[0]}!`, 'success')
        navigate(getPortalHome(user.role), { replace: true })
      } catch (err) {
        const msg =
          err.response?.data?.error ||
          'Google sign-in session expired. Please click Continue with Google again.'
        navigate(`/login?error=${encodeURIComponent(msg)}`, { replace: true })
      }
    }

    completeLogin()
  }, [applySession, navigate, params, setSessionUser, showToast, syncFromBackend])

  return (
    <div className="role-gate-panel anim-in">
      <h3>{statusText}</h3>
      <p>Setting up your EarlyStage portal.</p>
    </div>
  )
}
