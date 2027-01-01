import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  RefreshCw,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  requestLoginOtpApi,
  requestResetOtpApi,
  resendOtpApi,
  verifyResetOtpApi,
} from '../api/authApi'
import { AuthShowcasePanel } from '../components/auth/AuthShowcasePanel'
import { GoogleButton } from '../components/auth/GoogleButton'
import { OtpInput } from '../components/auth/OtpInput'
import { useAuth } from '../hooks/useAuth'
import { useMarketplace } from '../hooks/useMarketplace'
import { getPortalHome } from '../utils/portalPaths'

function getStrength(pw) {
  let score = 0
  if (pw.length >= 8) score += 1
  if (pw.length >= 12) score += 1
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1
  if (/\d|[^A-Za-z0-9]/.test(pw)) score += 1
  return score
}

export function LoginPage() {
  const { login, verifyLoginOtp, resetPasswordWithOtp } = useAuth()
  const { showToast, syncFromBackend, backendStatus } = useMarketplace()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const nextPath = params.get('next') || ''
  const oauthError = params.get('error') || ''

  // 'password' | 'otp' | 'forgot'
  const [mode, setMode] = useState('password')
  // For 'otp': 'email' | 'code'
  // For 'forgot': 'email' | 'code' | 'newpass' | 'done'
  const [otpStep, setOtpStep] = useState('email')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [showPw, setShowPw] = useState(false)

  const [otp, setOtp] = useState('')
  const [otpError, setOtpError] = useState(false)
  const [delivery, setDelivery] = useState('')
  const [devPreviewOtp, setDevPreviewOtp] = useState('')
  const [cooldown, setCooldown] = useState(0)
  const [resending, setResending] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(oauthError)
  const [honeypot, setHoneypot] = useState('')
  const [formLoadedAt] = useState(() => Date.now())

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [cooldown])

  const finishAuth = async (loggedInUser, message) => {
    await syncFromBackend?.()
    if (!loggedInUser.role) {
      navigate('/', { replace: true })
      return
    }
    showToast(message || `Welcome back, ${loggedInUser.name.split(' ')[0]}!`, 'success')
    // Block protocol-relative (//evil.com), backslash (/\evil.com), and path-traversal open redirects
    const isSafeRelative =
      nextPath && /^\/(?!\/|\\)/.test(nextPath) && !nextPath.includes('..')
    const safeTarget = isSafeRelative ? nextPath : getPortalHome(loggedInUser.role)
    navigate(safeTarget, { replace: true })
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setOtpStep('email')
    setOtp('')
    setOtpError(false)
    setError('')
    setDevPreviewOtp('')
    setResetToken('')
    setNewPassword('')
    setConfirmNewPassword('')
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login({ email, password, website_url: honeypot, _ts: formLoadedAt })
      await finishAuth(user)
    } catch (err) {
      setError(err.response?.data?.error || 'Could not log in. Check your details.')
    } finally {
      setLoading(false)
    }
  }

  const handleRequestOtp = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const apiFn = mode === 'forgot' ? requestResetOtpApi : requestLoginOtpApi
      const res = await apiFn({
        email: email.trim().toLowerCase(),
        website_url: honeypot,
        _ts: formLoadedAt,
      })
      setDelivery(res.delivery || 'smtp')
      setDevPreviewOtp(res.devPreviewOtp || '')
      setCooldown(res.cooldownSec || 60)
      setOtp('')
      setOtpError(false)
      setOtpStep('code')
      showToast(
        res.delivery === 'smtp'
          ? '6-digit verification code sent to your inbox.'
          : 'Dev preview code generated.',
        'success'
      )
    } catch (err) {
      if (err.response?.data?.retryAfterSec) {
        setCooldown(err.response.data.retryAfterSec)
      }
      setError(err.response?.data?.error || 'Could not send verification code.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyLoginOtp = async (codeArg) => {
    const code = (codeArg ?? otp).replace(/\D/g, '')
    if (code.length !== 6) {
      setOtpError(true)
      setError('Enter all 6 digits of your sign-in code.')
      return
    }
    setError('')
    setOtpError(false)
    setLoading(true)
    try {
      const user = await verifyLoginOtp({ email: email.trim().toLowerCase(), otp: code })
      await finishAuth(user)
    } catch (err) {
      setOtpError(true)
      setError(err.response?.data?.error || 'Invalid or expired code.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyResetOtp = async (codeArg) => {
    const code = (codeArg ?? otp).replace(/\D/g, '')
    if (code.length !== 6) {
      setOtpError(true)
      setError('Enter all 6 digits of your reset code.')
      return
    }
    setError('')
    setOtpError(false)
    setLoading(true)
    try {
      const res = await verifyResetOtpApi({ email: email.trim().toLowerCase(), otp: code })
      setResetToken(res.resetToken)
      setOtpStep('newpass')
      showToast('Code verified! Choose your new password.', 'success')
    } catch (err) {
      setOtpError(true)
      setError(err.response?.data?.error || 'Invalid or expired reset code.')
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    setError('')
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    try {
      await resetPasswordWithOtp({
        email: email.trim().toLowerCase(),
        resetToken,
        newPassword,
      })
      setResetToken('')
      setNewPassword('')
      setConfirmNewPassword('')
      setPassword('')
      setOtpStep('done')
      showToast('Password updated. Please log in with your new password.', 'success')
    } catch (err) {
      setError(err.response?.data?.error || 'Could not reset password. Start again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (cooldown > 0 || resending) return
    setResending(true)
    setError('')
    try {
      const purpose = mode === 'forgot' ? 'reset' : 'login'
      const res = await resendOtpApi(email.trim().toLowerCase(), purpose)
      setDelivery(res.delivery || 'smtp')
      setDevPreviewOtp(res.devPreviewOtp || '')
      setCooldown(res.cooldownSec || 60)
      setOtp('')
      setOtpError(false)
      showToast('A fresh verification code has been sent.', 'success')
    } catch (err) {
      if (err.response?.data?.retryAfterSec) {
        setCooldown(err.response.data.retryAfterSec)
      }
      setError(err.response?.data?.error || 'Could not resend code.')
    } finally {
      setResending(false)
    }
  }

  const strength = getStrength(newPassword)
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength]
  const strengthClass = ['', 'weak', 'fair', 'good', 'strong'][strength]

  return (
    <div className="es-auth anim-in">
      <AuthShowcasePanel initialSlide={0} />

      <section className="ea-card" aria-label="Log in to EarlyStage">
        {backendStatus === 'local' && (
          <div className="ea-alert" style={{ marginBottom: 16 }}>
            Could not connect to EarlyStage servers right now. Please refresh in a moment and try again.
          </div>
        )}

        {/* MAIN LOGIN VIEW (Password | Email OTP tabs) */}
        {(mode === 'password' || (mode === 'otp' && otpStep === 'email')) && (
          <>
            <h1>
              Welcome back
              <img src="/accounts/wave.png" alt="" className="ea-heading-img" draggable="false" />
            </h1>
            <p className="ea-sub">Log in to your EarlyStage account.</p>

            <GoogleButton
              label="Continue with Google"
              onSuccess={(user) => finishAuth(user)}
              onError={(msg) => setError(msg)}
            />

            <div className="ea-or">or continue with email</div>

            <div className="ea-tabs" role="group" aria-label="Login method">
              <button
                type="button"
                className="ea-tab"
                aria-pressed={mode === 'password'}
                onClick={() => switchMode('password')}
              >
                <LockKeyhole size={15} aria-hidden="true" />
                Password
              </button>
              <button
                type="button"
                className="ea-tab"
                aria-pressed={mode === 'otp'}
                onClick={() => switchMode('otp')}
              >
                <Mail size={15} aria-hidden="true" />
                Email OTP
              </button>
            </div>

            {error && (
              <div className="ea-alert" role="alert" style={{ marginBottom: 14 }}>
                {error}
              </div>
            )}

            {mode === 'password' ? (
              <form className="ea-form" onSubmit={handlePasswordSubmit}>
                <div className="ea-hp-field" aria-hidden="true">
                  <label htmlFor="lg-hp">Website</label>
                  <input
                    id="lg-hp"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div>
                  <div className="ea-field-label">
                    <label htmlFor="login-email">Email address</label>
                  </div>
                  <div className="ea-control">
                    <Mail size={18} aria-hidden="true" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      autoComplete="email"
                      spellCheck="false"
                      autoCapitalize="off"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <div className="ea-field-label">
                    <label htmlFor="login-password">Password</label>
                    <button
                      type="button"
                      className="ea-link"
                      onClick={() => switchMode('forgot')}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="ea-control">
                    <LockKeyhole size={18} aria-hidden="true" />
                    <input
                      id="login-password"
                      type={showPw ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="ea-reveal"
                      aria-label={showPw ? 'Hide password' : 'Show password'}
                      aria-pressed={showPw}
                      onClick={() => setShowPw((v) => !v)}
                    >
                      {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button type="submit" className="ea-primary" disabled={loading}>
                  {loading ? 'Logging in…' : 'Log in'}
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </form>
            ) : (
              <form className="ea-form" onSubmit={handleRequestOtp}>
                <div className="ea-hp-field" aria-hidden="true">
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>
                <div>
                  <div className="ea-field-label">
                    <label htmlFor="otp-email">Email address</label>
                  </div>
                  <div className="ea-control">
                    <Mail size={18} aria-hidden="true" />
                    <input
                      id="otp-email"
                      type="email"
                      required
                      autoComplete="email"
                      spellCheck="false"
                      autoCapitalize="off"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <p className="ea-helper">
                  We’ll email a 6-digit one-time code so you can sign in without a password.
                </p>
                <button type="submit" className="ea-primary" disabled={loading}>
                  {loading ? 'Sending code…' : 'Send sign-in code'}
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </form>
            )}

            <p className="ea-switch">
              New to EarlyStage?{' '}
              <Link
                to={`/signup${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ''}`}
                className="ea-link"
              >
                Create an account
              </Link>
            </p>
          </>
        )}

        {/* FORGOT PASSWORD — STEP 1: EMAIL */}
        {mode === 'forgot' && otpStep === 'email' && (
          <>
            <button type="button" className="ea-back" onClick={() => switchMode('password')}>
              <ArrowLeft size={16} aria-hidden="true" />
              Back to login
            </button>
            <img src="/accounts/key.png" alt="" className="ea-symbol" draggable="false" />
            <h1>Forgot your password?</h1>
            <p className="ea-sub">
              Enter the email address for your EarlyStage account to get a 6-digit reset code.
            </p>

            {error && (
              <div className="ea-alert" role="alert" style={{ marginTop: 16 }}>
                {error}
              </div>
            )}

            <form className="ea-form" style={{ marginTop: 22 }} onSubmit={handleRequestOtp}>
              <div className="ea-hp-field" aria-hidden="true">
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>
              <div>
                <div className="ea-field-label">
                  <label htmlFor="reset-email">Email address</label>
                </div>
                <div className="ea-control">
                  <Mail size={18} aria-hidden="true" />
                  <input
                    id="reset-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="ea-primary" disabled={loading}>
                {loading ? 'Sending reset code…' : 'Send reset code'}
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </form>
          </>
        )}

        {/* OTP VERIFICATION STEP (Login OTP or Reset OTP) */}
        {(mode === 'otp' || mode === 'forgot') && otpStep === 'code' && (
          <>
            <button type="button" className="ea-back" onClick={() => setOtpStep('email')}>
              <ArrowLeft size={16} aria-hidden="true" />
              Change email
            </button>
            <img src="/accounts/envelope.png" alt="" className="ea-symbol" draggable="false" />
            <h1>{mode === 'forgot' ? 'Verify your identity' : 'Check your email'}</h1>
            <p className="ea-sub">
              Enter the 6-digit code sent to <b>{email}</b>.
            </p>

            {error && (
              <div className="ea-alert" role="alert" style={{ marginTop: 16 }}>
                {error}
              </div>
            )}

            <form
              className="ea-form"
              style={{ marginTop: 22 }}
              onSubmit={(e) => {
                e.preventDefault()
                if (mode === 'forgot') handleVerifyResetOtp()
                else handleVerifyLoginOtp()
              }}
            >
              <div>
                <div className="ea-field-label">
                  <span>Verification code</span>
                </div>
                <OtpInput
                  value={otp}
                  error={otpError}
                  disabled={loading}
                  idPrefix={mode === 'forgot' ? 'reset-otp' : 'login-otp'}
                  onChange={(val) => {
                    setOtp(val)
                    if (otpError) setOtpError(false)
                  }}
                  onComplete={(val) => {
                    if (mode === 'forgot') handleVerifyResetOtp(val)
                    else handleVerifyLoginOtp(val)
                  }}
                />
              </div>

              <div className="ea-resend-row">
                <span>Expires in 10 minutes</span>
                <button
                  type="button"
                  className="ea-link"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13 }}
                  disabled={cooldown > 0 || resending}
                  onClick={handleResend}
                >
                  <RefreshCw size={13} className={resending ? 'ea-spin' : ''} aria-hidden="true" />
                  {cooldown > 0 ? `Resend in ${cooldown}s` : resending ? 'Sending…' : 'Resend code'}
                </button>
              </div>

              <button
                type="submit"
                className="ea-primary"
                disabled={loading || otp.length !== 6}
              >
                {loading
                  ? 'Verifying…'
                  : mode === 'forgot'
                    ? 'Verify code'
                    : 'Verify and log in'}
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </form>

            {delivery === 'preview' && devPreviewOtp && (
              <div className="ea-dev-code">
                <Mail size={20} aria-hidden="true" />
                <div>
                  <strong>Dev code &nbsp;{devPreviewOtp}</strong>
                  <small>Shown only because SMTP is not configured locally</small>
                </div>
                <button
                  type="button"
                  className="ea-link"
                  onClick={() => {
                    setOtp(devPreviewOtp)
                    setOtpError(false)
                  }}
                >
                  Use code
                </button>
              </div>
            )}
          </>
        )}

        {/* FORGOT PASSWORD — STEP 3: NEW PASSWORD (after verified OTP) */}
        {mode === 'forgot' && otpStep === 'newpass' && (
          <>
            <img src="/accounts/lock.png" alt="" className="ea-symbol" draggable="false" />
            <h1>Set a new password</h1>
            <p className="ea-sub">
              Choose a strong new password for <b>{email}</b>. All older sessions will be signed out.
            </p>

            {error && (
              <div className="ea-alert" role="alert" style={{ marginTop: 16 }}>
                {error}
              </div>
            )}

            <form className="ea-form" style={{ marginTop: 22 }} onSubmit={handleResetPassword}>
              <div>
                <div className="ea-field-label">
                  <label htmlFor="new-pw">New password</label>
                </div>
                <div className="ea-control">
                  <LockKeyhole size={18} aria-hidden="true" />
                  <input
                    id="new-pw"
                    type={showPw ? 'text' : 'password'}
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="ea-reveal"
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPw((v) => !v)}
                  >
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {newPassword && (
                  <div className="pw-strength">
                    <div className={`pw-bars ${strengthClass}`}>
                      {[1, 2, 3, 4].map((i) => (
                        <span key={i} className={strength >= i ? 'on' : ''} />
                      ))}
                    </div>
                    <span className="pw-label">{strengthLabel}</span>
                  </div>
                )}
              </div>

              <div>
                <div className="ea-field-label">
                  <label htmlFor="confirm-new-pw">Confirm new password</label>
                </div>
                <div className="ea-control">
                  <LockKeyhole size={18} aria-hidden="true" />
                  <input
                    id="confirm-new-pw"
                    type={showPw ? 'text' : 'password'}
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    placeholder="Re-enter your new password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="ea-primary" disabled={loading}>
                {loading ? 'Updating password…' : 'Reset password'}
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </form>
          </>
        )}

        {/* FORGOT PASSWORD — STEP 4: DONE */}
        {mode === 'forgot' && otpStep === 'done' && (
          <>
            <img src="/accounts/shield.png" alt="" className="ea-symbol" draggable="false" />
            <h1>Password updated</h1>
            <p className="ea-sub" style={{ marginBottom: 24 }}>
              We sent a confirmation email to <b>{email}</b>. Sign in with your new password to access your portal.
            </p>
            <button type="button" className="ea-primary" onClick={() => switchMode('password')}>
              Back to login
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </>
        )}
      </section>
    </div>
  )
}
