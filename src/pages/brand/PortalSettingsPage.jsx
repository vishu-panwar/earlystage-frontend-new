import {
  ArrowRight,
  Building2,
  Download,
  Laptop,
  LogOut,
  MapPin,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  User as UserIcon,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  fetchMyGrievancesApi,
  selfExportDataApi,
  submitMyGrievanceApi,
} from '../../api/adminApi'
import {
  getSecurityActivityApi,
  revokeOtherSessionsApi,
} from '../../api/authApi'
import { useAuth } from '../../hooks/useAuth'
import { useMarketplace } from '../../hooks/useMarketplace'

export function PortalSettingsPage() {
  const { user, logout, applySession } = useAuth()
  const { backendStatus, openConfirm, resetDemo, showToast } = useMarketplace()
  const navigate = useNavigate()

  const [tickets, setTickets] = useState([])
  const [loginHistory, setLoginHistory] = useState([])
  const [revoking, setRevoking] = useState(false)
  const [category, setCategory] = useState('access')
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    if (backendStatus === 'connected' && user) {
      fetchMyGrievancesApi()
        .then((list) => {
          if (active) setTickets(list)
        })
        .catch(() => {})
      getSecurityActivityApi()
        .then((data) => {
          if (active) setLoginHistory(data.loginHistory || [])
        })
        .catch(() => {})
    }
    return () => {
      active = false
    }
  }, [backendStatus, user])

  const handleRevokeAll = async () => {
    setRevoking(true)
    try {
      const res = await revokeOtherSessionsApi()
      if (res?.token && res?.user) {
        applySession(res.token, res.user)
      }
      showToast('All other devices have been signed out safely.', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not revoke sessions.', 'error')
    } finally {
      setRevoking(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    showToast('Signed out successfully.', 'info')
    navigate('/')
  }

  const handleSelfExport = async () => {
    try {
      const data = await selfExportDataApi()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `earlystage-my-data-${(user?.id || 'user').slice(-6)}.json`
      a.click()
      URL.revokeObjectURL(url)
      showToast('Personal data exported per DPDP Act 2023 Sec. 11.', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not export data.', 'error')
    }
  }

  const handleGrievanceSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const created = await submitMyGrievanceApi({
        category,
        subject: subject.trim(),
        description: description.trim(),
      })
      setTickets((prev) => [created, ...prev])
      setSubject('')
      setDescription('')
      showToast(`DPDP request ${created.ticketCode} submitted (7-day SLA).`, 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not submit request.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="anim-in">
      <div className="dash-header">
        <div>
          <h1>Account Settings &amp; Privacy</h1>
          <p>Manage your EarlyStage profile, session, and DPDP Act 2023 Data Principal rights.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 20, maxWidth: 780 }}>
        {(user?.role === 'brand' || user?.role === 'admin') && (
          <section className="dash-card" style={{ background: '#f4f8ff', borderColor: '#c9dafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Building2 size={22} color="var(--blue)" aria-hidden="true" />
              <div>
                <strong style={{ fontSize: 15, display: 'block' }}>Business, GST, Payments &amp; Shipping moved to Brand Profile</strong>
                <span style={{ fontSize: 13.5, color: '#42567d' }}>
                  Manage legal disclosures, licences, Razorpay/UPI links &amp; India Post API in a clean dedicated workspace.
                </span>
              </div>
            </div>
            <Link to="/brand/profile" className="btn btn-sm">
              Open Brand Profile <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </section>
        )}

        <section className="dash-card">
          <div className="dash-card-head">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <UserIcon size={18} color="var(--blue)" aria-hidden="true" />
              Profile Details
            </h2>
            <span className="badge">{user?.role?.toUpperCase()} PORTAL</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
            <div>
              <span style={{ fontSize: 12, color: 'var(--muted)', display: 'block' }}>Full name</span>
              <strong style={{ fontSize: 15 }}>{user?.name}</strong>
            </div>
            <div>
              <span style={{ fontSize: 12, color: 'var(--muted)', display: 'block' }}>Email address</span>
              <strong style={{ fontSize: 15 }}>{user?.email}</strong>
            </div>
            <div>
              <span style={{ fontSize: 12, color: 'var(--muted)', display: 'block' }}>Sign-in provider</span>
              <strong style={{ fontSize: 14.5, textTransform: 'capitalize' }}>
                {user?.authProvider || 'local'}
              </strong>
            </div>
            <div>
              <span style={{ fontSize: 12, color: 'var(--muted)', display: 'block' }}>DPDP Consent</span>
              <span className="badge badge-green" style={{ marginTop: 4 }}>
                <ShieldCheck size={12} aria-hidden="true" />
                {user?.consentStatus || 'granted'} ({user?.consentVersion || 'dpdp-v1.0'})
              </span>
            </div>
          </div>
        </section>

        {/* Security & Login Device Activity */}
        {backendStatus === 'connected' && (
          <section className="dash-card" style={{ display: 'grid', gap: 14 }}>
            <div className="dash-card-head" style={{ marginBottom: 0 }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldAlert size={18} color="var(--blue)" aria-hidden="true" />
                Security &amp; Login Activity
              </h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={revoking}
                onClick={handleRevokeAll}
              >
                <LogOut size={14} aria-hidden="true" />
                {revoking ? 'Signing out…' : 'Sign out other devices'}
              </button>
            </div>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--gray)' }}>
              Recent sign-ins across your account (device, browser, IP, approximate location &amp; IST time). Alerts are emailed on every new login.
            </p>
            {loginHistory.length === 0 ? (
              <div style={{ fontSize: 13.5, color: 'var(--muted)', padding: '10px 0' }}>
                No recorded sign-ins yet — future logins will appear here automatically.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 8 }}>
                {loginHistory.map((item, idx) => {
                  const isMobile = item.deviceType === 'Mobile' || item.deviceType === 'Tablet'
                  const DeviceIcon = isMobile ? Smartphone : Laptop
                  return (
                    <div
                      key={`${item.loggedAt}-${idx}`}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 10,
                        padding: '11px 14px',
                        borderRadius: 12,
                        background: idx === 0 ? '#f4f8ff' : 'var(--paper)',
                        border: `1px solid ${idx === 0 ? '#c9dafc' : 'var(--line)'}`,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                        <DeviceIcon size={18} color={idx === 0 ? 'var(--blue)' : 'var(--muted)'} aria-hidden="true" />
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: 13.5 }}>{item.deviceLabel || 'Unknown device'}</strong>
                            <span className="badge badge-neutral">{item.method}</span>
                            {idx === 0 && <span className="badge badge-green">Latest</span>}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                            <MapPin size={11} aria-hidden="true" />
                            {item.location || 'Unknown'} · IP: {item.ip || 'Unknown'}
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--gray)', whiteSpace: 'nowrap' }}>
                        {item.loggedAt
                          ? new Date(item.loggedAt).toLocaleString('en-IN', {
                              timeZone: 'Asia/Kolkata',
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: true,
                            }) + ' IST'
                          : ''}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )}

        {/* DPDP Self-Service Rights */}
        {backendStatus === 'connected' && (
          <section className="dash-card" style={{ display: 'grid', gap: 16 }}>
            <div className="dash-card-head" style={{ marginBottom: 0 }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={18} color="var(--green)" aria-hidden="true" />
                Your Data Rights (DPDP Act, 2023)
              </h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleSelfExport}>
                <Download size={14} aria-hidden="true" />
                Download My Data
              </button>
            </div>

            <form onSubmit={handleGrievanceSubmit} style={{ display: 'grid', gap: 10, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
              <strong style={{ fontSize: 14 }}>Submit a Data Request or Grievance (Sec. 12–13)</strong>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 10 }}>
                <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Request category">
                  <option value="access">Data Access</option>
                  <option value="correction">Data Correction</option>
                  <option value="erasure">Account Erasure</option>
                  <option value="consent">Withdraw Consent</option>
                  <option value="breach">Report Breach</option>
                  <option value="other">Other Grievance</option>
                </select>
                <input
                  type="text"
                  required
                  minLength={4}
                  maxLength={120}
                  placeholder="Short subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>
              <textarea
                rows={3}
                required
                minLength={10}
                maxLength={800}
                placeholder="Describe your request clearly. Tracked with a 7-day response SLA."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <div>
                <button type="submit" className="btn btn-sm" disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Submit DPDP Request'}
                </button>
              </div>
            </form>

            {tickets.length > 0 && (
              <div style={{ display: 'grid', gap: 8, paddingTop: 10, borderTop: '1px solid var(--line)' }}>
                <strong style={{ fontSize: 13 }}>Your submitted requests</strong>
                {tickets.map((t) => (
                  <div key={t.id} style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div>
                      <strong style={{ fontSize: 13.5 }}>{t.ticketCode} · {t.subject}</strong>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{t.category} · {t.resolutionNote || 'Pending review'}</div>
                    </div>
                    <span className={`badge ${t.status === 'Resolved' ? 'badge-green' : t.status === 'In Review' ? 'badge-amber' : 'badge-red'}`}>{t.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="dash-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <strong style={{ display: 'block' }}>Session</strong>
            <span style={{ fontSize: 13.5, color: 'var(--gray)' }}>
              Sign out from this browser session safely.
            </span>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
            <LogOut size={15} aria-hidden="true" />
            Sign out
          </button>
        </section>

        {user?.role === 'admin' && (
          <section className="dash-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <strong style={{ display: 'block' }}>Reset Demo Database</strong>
              <span style={{ fontSize: 13.5, color: 'var(--gray)' }}>
                Restore starter demo listings and wipe non-demo records.
              </span>
            </div>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() =>
                openConfirm({
                  title: 'Reset all demo data?',
                  message: 'This resets listings, bids, saves, and leads in MongoDB.',
                  confirmLabel: 'Reset demo',
                  danger: true,
                  onConfirm: resetDemo,
                })
              }
            >
              <RotateCcw size={15} aria-hidden="true" />
              Reset demo
            </button>
          </section>
        )}
      </div>
    </div>
  )
}
