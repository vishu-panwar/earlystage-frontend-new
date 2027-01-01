import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  RefreshCw,
  UserRound,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { requestSignupOtpApi, resendOtpApi } from '../api/authApi'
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

export function SignupPage() {
  const { verifySignupOtp } = useAuth()
  const { showToast, syncFromBackend, backendStatus } = useMarketplace()
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const [step, setStep] = useState('details') // 'details' | 'otp'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPw, setShowPw] = useState(false)

  const [otp, setOtp] = useState('')
  const [otpError, setOtpError] = useState(false)
  const [delivery, setDelivery] = useState('')
  const [devPreviewOtp, setDevPreviewOtp] = useState('')
  const [cooldown, setCooldown] = useState(0)
  const [resending, setResending] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [formLoadedAt] = useState(() => Date.now())

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [cooldown])

  const strength = getStrength(password)
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength]
  const strengthClass = ['', 'weak', 'fair', 'good', 'strong'][strength]

  const finishAuth = async (newUser) => {
    await syncFromBackend?.()
    if (newUser.role) {
      showToast(`Welcome back, ${newUser.name.split(' ')[0]}!`, 'success')
      navigate(getPortalHome(newUser.role), { replace: true })
    }
    // Otherwise RoleOnboardingModal opens automatically right after OTP verification!
  }

  const handleRequestOtp = async (e) => {
    e.preventDefault()
    setError('')
    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).')
      return
    }
    if (password.length < 8) {
      setError('Use a password of at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      const res = await requestSignupOtpApi({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        website_url: honeypot,
        _ts: formLoadedAt,
      })
      setDelivery(res.delivery || 'smtp')
      setDevPreviewOtp(res.devPreviewOtp || '')
      setCooldown(res.cooldownSec || 60)
      setOtp('')
      setOtpError(false)
      setStep('otp')
      showToast(
        res.delivery === 'smtp'
          ? 'Verification code sent to your email.'
          : 'Dev preview OTP generated.',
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

  const verifyCode = async (codeArg) => {
    const code = (codeArg ?? otp).replace(/\D/g, '')
    if (code.length !== 6) {
      setOtpError(true)
      setError('Enter all 6 digits of your verification code.')
      return
    }
    setError('')
    setOtpError(false)
    setLoading(true)
    try {
      const user = await verifySignupOtp({
        email: email.trim().toLowerCase(),
        otp: code,
      })
      await finishAuth(user)
    } catch (err) {
      setOtpError(true)
      setError(err.response?.data?.error || 'Invalid or expired code.')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (cooldown > 0 || resending) return
    setResending(true)
    setError('')
    try {
      const res = await resendOtpApi(email.trim().toLowerCase(), 'signup')
      setDelivery(res.delivery || 'smtp')
      setDevPreviewOtp(res.devPreviewOtp || '')
      setCooldown(res.cooldownSec || 60)
      setOtp('')
      setOtpError(false)
      showToast('Fresh verification code sent.', 'success')
    } catch (err) {
      if (err.response?.data?.retryAfterSec) {
        setCooldown(err.response.data.retryAfterSec)
      }
      setError(err.response?.data?.error || 'Could not resend verification code.')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="es-auth anim-in">
      <AuthShowcasePanel initialSlide={1} />

      <section className="ea-card ea-signup" aria-label="Create your EarlyStage account">
        {backendStatus === 'local' && (
          <div className="ea-alert" style={{ marginBottom: 14 }}>
            Could not connect to EarlyStage servers right now. Please refresh in a moment and try again.
          </div>
        )}

        {step === 'details' ? (
          <>
            <h1>Create your account</h1>
            <p className="ea-sub">Verify your email, then choose your portal.</p>

            <GoogleButton
              label="Continue with Google"
              onSuccess={(user) => finishAuth(user)}
              onError={(msg) => setError(msg)}
            />

            <div className="ea-or">or sign up with email</div>

            {error && (
              <div className="ea-alert" role="alert" style={{ marginBottom: 14 }}>
                {error}
              </div>
            )}

            <form className="ea-form" onSubmit={handleRequestOtp}>
              <div className="ea-hp-field" aria-hidden="true">
                <label htmlFor="su-hp">Website</label>
                <input
                  id="su-hp"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div>
                <div className="ea-field-label">
                  <label htmlFor="signup-name">Full name</label>
                </div>
                <div className="ea-control">
                  <UserRound size={18} aria-hidden="true" />
                  <input
                    id="signup-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                    placeholder="e.g. Aarav Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <div className="ea-field-label">
                  <label htmlFor="signup-email">Email address</label>
                </div>
                <div className="ea-control">
                  <Mail size={18} aria-hidden="true" />
                  <input
                    id="signup-email"
                    type="email"
                    required
                    maxLength={254}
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
                  <label htmlFor="signup-password">Password</label>
                </div>
                <div className="ea-control">
                  <LockKeyhole size={18} aria-hidden="true" />
                  <input
                    id="signup-password"
                    type={showPw ? 'text' : 'password'}
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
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
                {password && (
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
                  <label htmlFor="signup-confirm">Confirm password</label>
                </div>
                <div className="ea-control">
                  <LockKeyhole size={18} aria-hidden="true" />
                  <input
                    id="signup-confirm"
                    type={showPw ? 'text' : 'password'}
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="ea-primary" disabled={loading}>
                {loading ? 'Sending code…' : 'Send verification code'}
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </form>

            <p className="ea-consent">
              By continuing, you consent to processing your name &amp; email per India’s DPDP Act, 2023.{' '}
              <Link to="/privacy" className="ea-link">
                Privacy notice
              </Link>
              .
            </p>
          </>
        ) : (
          <>
            <button
              type="button"
              className="ea-back"
              onClick={() => {
                setStep('details')
                setError('')
                setOtp('')
                setOtpError(false)
              }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Change email
            </button>
            <img src="/accounts/envelope.png" alt="" className="ea-symbol" draggable="false" />
            <h1>Verify your email</h1>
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
                verifyCode()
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
                  idPrefix="signup-otp"
                  onChange={(val) => {
                    setOtp(val)
                    if (otpError) setOtpError(false)
                  }}
                  onComplete={(val) => verifyCode(val)}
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
                {loading ? 'Verifying…' : 'Verify and continue'}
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

        <p className="ea-switch">
          Already have an account?{' '}
          <Link
            to={`/login${params.get('next') ? `?next=${encodeURIComponent(params.get('next'))}` : ''}`}
            className="ea-link"
          >
            Log in
          </Link>
        </p>
      </section>
    </div>
  )
}
