import { useCallback, useEffect, useMemo, useState } from 'react'
import { AUTH_TOKEN_KEY } from '../api/axios'
import {
  getAuthConfigApi,
  getMeApi,
  googleAuthApi,
  loginApi,
  logoutApi,
  resetPasswordApi,
  selectRoleApi,
  signupApi,
  verifyLoginOtpApi,
  verifySignupOtpApi,
} from '../api/authApi'
import { AuthContext } from './authStore'

function saveToken(token) {
  try {
    if (token) window.localStorage.setItem(AUTH_TOKEN_KEY, token)
    else window.localStorage.removeItem(AUTH_TOKEN_KEY)
  } catch {
    // Ignore storage error
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authConfig, setAuthConfig] = useState({
    googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
    googleEnabled: Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID),
    googleOAuthMode: 'loading',
    googleCallbackUrl: '',
    devGoogleEnabled: false,
    otpEnabled: true,
    smtpConfigured: false,
  })
  const [authConfigLoaded, setAuthConfigLoaded] = useState(false)

  useEffect(() => {
    let active = true
    Promise.allSettled([getMeApi(), getAuthConfigApi()]).then(
      ([meRes, cfgRes]) => {
        if (!active) return
        if (meRes.status === 'fulfilled') {
          setUser(meRes.value || null)
        } else {
          setUser(null)
        }
        if (cfgRes.status === 'fulfilled' && cfgRes.value) {
          setAuthConfig((prev) => ({
            googleClientId: cfgRes.value.googleClientId || prev.googleClientId,
            googleEnabled: Boolean(cfgRes.value.googleEnabled || prev.googleClientId),
            googleOAuthMode: cfgRes.value.googleOAuthMode || 'disabled',
            googleCallbackUrl: cfgRes.value.googleCallbackUrl || prev.googleCallbackUrl,
            devGoogleEnabled: Boolean(cfgRes.value.devGoogleEnabled),
            otpEnabled: cfgRes.value.otpEnabled !== false,
            smtpConfigured: Boolean(cfgRes.value.smtpConfigured),
          }))
        } else {
          setAuthConfig((prev) => ({ ...prev, googleOAuthMode: 'disabled' }))
        }
        setAuthConfigLoaded(true)
        setAuthLoading(false)
      }
    )
    return () => {
      active = false
    }
  }, [])

  const signup = useCallback(async ({ name, email, password }) => {
    const res = await signupApi({ name, email, password })
    saveToken(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const login = useCallback(async ({ email, password, website_url, _ts }) => {
    const res = await loginApi({ email, password, website_url, _ts })
    saveToken(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const verifySignupOtp = useCallback(async ({ email, otp }) => {
    const res = await verifySignupOtpApi({ email, otp })
    saveToken(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const verifyLoginOtp = useCallback(async ({ email, otp }) => {
    const res = await verifyLoginOtpApi({ email, otp })
    saveToken(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const resetPasswordWithOtp = useCallback(async ({ email, resetToken, newPassword }) => {
    const res = await resetPasswordApi({ email, resetToken, newPassword })
    // Never auto-login after password reset — clear stale local session!
    saveToken(null)
    setUser(null)
    return res
  }, [])

  const loginWithGoogle = useCallback(async (payload) => {
    const res = await googleAuthApi(payload)
    saveToken(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const assignRole = useCallback(async (role) => {
    const res = await selectRoleApi(role)
    saveToken(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutApi()
    } catch {
      // Clear local session even if server unreachable
    }
    saveToken(null)
    setUser(null)
  }, [])

  const setSessionUser = useCallback((nextUser) => {
    setUser(nextUser || null)
  }, [])

  const applySession = useCallback((token, nextUser) => {
    saveToken(token || null)
    setUser(nextUser || null)
  }, [])

  const needsRoleSelection = Boolean(user && !user.role)

  const value = useMemo(
    () => ({
      user,
      authLoading,
      authConfig,
      authConfigLoaded,
      needsRoleSelection,
      signup,
      login,
      verifySignupOtp,
      verifyLoginOtp,
      resetPasswordWithOtp,
      loginWithGoogle,
      assignRole,
      logout,
      setSessionUser,
      applySession,
    }),
    [
      user,
      authLoading,
      authConfig,
      authConfigLoaded,
      needsRoleSelection,
      signup,
      login,
      verifySignupOtp,
      verifyLoginOtp,
      resetPasswordWithOtp,
      loginWithGoogle,
      assignRole,
      logout,
      setSessionUser,
      applySession,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
