import {
  Bell,
  Download,
  FileText,
  Laptop,
  LogOut,
  MapPin,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  fetchMyGrievancesApi,
  selfExportDataApi,
  submitMyGrievanceApi,
} from '../../api/adminApi'
import { getSecurityActivityApi, revokeOtherSessionsApi, updateProfileApi } from '../../api/authApi'
import { CustomerModal } from '../../components/customer/CustomerModal'
import { useAuth } from '../../hooks/useAuth'
import { useMarketplace } from '../../hooks/useMarketplace'
import {
  formatDateIN,
  formatTimeIST,
  getAlertPrefsKey,
  getChipTone,
  getInitials,
  loadJsonStorage,
  saveJsonStorage,
} from '../../utils/customerPortalHelpers'

const TABS = ['Profile', 'Security', 'Notifications', 'Privacy']

export function CustomerSettingsPage() {
  const { user, logout, applySession, setSessionUser } = useAuth()
  const { backendStatus, showToast } = useMarketplace()
  const navigate = useNavigate()

  const [tab, setTab] = useState('Profile')
  const [loginHistory, setLoginHistory] = useState([])
  const [tickets, setTickets] = useState([])
  const [revoking, setRevoking] = useState(false)
  const [confirmRevoke, setConfirmRevoke] = useState(false)

  const [alertState, setAlertState] = useState(() => ({
    uid: user?.id || 'anon',
    prefs: loadJsonStorage(getAlertPrefsKey(user?.id), { orders: true, requests: true, drops: true }),
  }))
  const alerts =
    alertState.uid === (user?.id || 'anon')
      ? alertState.prefs
      : loadJsonStorage(getAlertPrefsKey(user?.id), { orders: true, requests: true, drops: true })

  const [nameInput, setNameInput] = useState(user?.name || '')
  const [savingName, setSavingName] = useState(false)
  const [category, setCategory] = useState('access')
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    if (backendStatus === 'connected' && user) {
      fetchMyGrievancesApi()
        .then((list) => {
          if (active) setTickets(list || [])
        })
        .catch(() => {})
      getSecurityActivityApi()
        .then((data) => {
          if (active) setLoginHistory(data?.loginHistory || [])
        })
        .catch(() => {})
    }
    return () => {
      active = false
    }
  }, [backendStatus, user])

  const toggleAlert = (key) => {
    const uid = user?.id || 'anon'
    const next = { ...alerts, [key]: !alerts[key] }
    setAlertState({ uid, prefs: next })
    saveJsonStorage(getAlertPrefsKey(user?.id), next)
    showToast('Notification preference saved.', 'info')
  }

  const handleRevokeAll = async () => {
    setRevoking(true)
    try {
      const res = await revokeOtherSessionsApi()
      if (res?.token && res?.user) {
        applySession(res.token, res.user)
      }
      setConfirmRevoke(false)
      showToast('All other devices have been signed out.', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not revoke sessions.', 'error')
    } finally {
      setRevoking(false)
    }
  }

  const handleExport = async () => {
    try {
      const data = await selfExportDataApi()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `earlystage-my-data-${(user?.id || 'user').slice(-6)}.json`
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 10000)
      showToast('Personal data exported per DPDP Act 2023 Sec. 11.', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not export data.', 'error')
    }
  }

  const handleGrievance = async (e) => {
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

  const handleSaveName = async (e) => {
    e.preventDefault()
    if (nameInput.trim().length < 2) {
      showToast('Name must be at least 2 characters.', 'error')
      return
    }
    setSavingName(true)
    try {
      const res = await updateProfileApi({ name: nameInput.trim() })
      if (res?.user) setSessionUser(res.user)
      showToast('Profile name updated.', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update profile.', 'error')
    } finally {
      setSavingName(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    showToast('Signed out successfully.', 'info')
    navigate('/')
  }

  return (
    <div className="anim-in">
      <div className="cp-page-head">
        <div>
          <h1>Account settings</h1>
          <p>Manage your profile, sign-ins, notifications and privacy preferences.</p>
        </div>
      </div>

      <div className="cp-filters" role="tablist" aria-label="Settings sections">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            className={`cp-filter ${tab === t ? 'selected' : ''}`}
            aria-selected={tab === t}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="cp-settings-body">
        {tab === 'Profile' && (
          <div className="cp-cols">
            <section className="cp-panel">
              <div className="cp-panel-title">
                <h2>Profile details</h2>
                <span className="cp-chip blue">Customer Portal</span>
              </div>

              <div className="cp-identity">
                <span className="cp-avatar">
                  {user?.avatar ? (
                    <img src={user.avatar} alt="" referrerPolicy="no-referrer" />
                  ) : (
                    getInitials(user?.name)
                  )}
                </span>
                <div>
                  <h3>{user?.name || 'Customer'}</h3>
                  <p>{user?.email}</p>
                </div>
              </div>

              <form onSubmit={handleSaveName}>
                <label className="cp-field">
                  Full name
                  <input
                    required
                    minLength={2}
                    maxLength={80}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                  />
                </label>
                <label className="cp-field">
                  Email address (verified &amp; locked)
                  <input value={user?.email || ''} disabled style={{ background: '#f5f6f8', color: '#647084' }} />
                </label>
                <div className="cp-split">
                  <span>Sign-in method</span>
                  <strong style={{ textTransform: 'capitalize' }}>
                    {user?.authProvider === 'google' ? 'Google OAuth' : 'Email / OTP'}
                  </strong>
                </div>
                <div className="cp-split">
                  <span>Privacy consent</span>
                  <span className="cp-chip">
                    {user?.consentStatus || 'granted'} ({user?.consentVersion || 'dpdp-v1.0'})
                  </span>
                </div>
                <div className="cp-btns cp-form-actions">
                  <button type="submit" className="cp-btn primary" disabled={savingName}>
                    {savingName ? 'Saving…' : 'Save changes'}
                  </button>
                </div>
              </form>
            </section>

            <div className="cp-stack">
              <section className="cp-panel">
                <div className="cp-panel-title">
                  <h2>
                    <MapPin size={19} aria-hidden="true" />
                    Saved billing address
                  </h2>
                </div>
                <p style={{ fontSize: 14, marginBottom: 12 }}>
                  Update your delivery and receipt address directly inside Payments &amp; Billing.
                </p>
                <Link to="/customer/billing" className="cp-btn sm">
                  Manage address &amp; billing
                </Link>
              </section>

              <section className="cp-panel">
                <div className="cp-panel-title">
                  <h2>Session</h2>
                </div>
                <p style={{ fontSize: 14, marginBottom: 12 }}>
                  Sign out from this browser session safely.
                </p>
                <button type="button" className="cp-btn sm" onClick={handleLogout}>
                  <LogOut size={15} aria-hidden="true" />
                  Sign out
                </button>
              </section>
            </div>
          </div>
        )}

        {tab === 'Security' && (
          <section className="cp-panel cp-settings-block">
            <div className="cp-panel-title" style={{ flexWrap: 'wrap' }}>
              <h2>
                <ShieldCheck size={20} aria-hidden="true" />
                Security &amp; login activity
              </h2>
              <button
                type="button"
                className="cp-btn sm"
                disabled={revoking}
                onClick={() => setConfirmRevoke(true)}
              >
                <LogOut size={14} aria-hidden="true" />
                Sign out other devices
              </button>
            </div>
            <p style={{ fontSize: 14, marginBottom: 10 }}>
              Recent sign-ins with approximate location, IP and IST timestamp.
            </p>

            {loginHistory.length === 0 ? (
              <p style={{ fontSize: 14, padding: '12px 0' }}>
                No recorded sign-ins yet — future logins appear here automatically.
              </p>
            ) : (
              <div>
                {loginHistory.map((item, idx) => {
                  const isMobile = item.deviceType === 'Mobile' || item.deviceType === 'Tablet'
                  const Icon = isMobile ? Smartphone : Laptop
                  return (
                    <div key={`${item.loggedAt}-${idx}`} className="cp-line-row" style={{ alignItems: 'flex-start' }}>
                      <span className="cp-glyph">
                        <Icon size={19} aria-hidden="true" />
                      </span>
                      <span className="cp-rowtext">
                        <strong style={{ whiteSpace: 'normal', overflow: 'visible', overflowWrap: 'anywhere' }}>
                          {item.deviceLabel || 'Unknown device'} · {item.method || 'Login'}
                        </strong>
                        <small style={{ whiteSpace: 'normal', overflow: 'visible', overflowWrap: 'anywhere', lineHeight: 1.45 }}>
                          {item.location || 'Approximate location unavailable'}
                          {item.ip ? ` · IP ${item.ip}` : ''}
                          <br />
                          {item.loggedAt
                            ? `${formatDateIN(item.loggedAt, true)} · ${formatTimeIST(item.loggedAt)}`
                            : ''}
                        </small>
                      </span>
                      {idx === 0 && <span className="cp-chip">Latest</span>}
                    </div>
                  )
                })}
              </div>
            )}

            <div className="cp-notice">
              <ShieldCheck size={17} aria-hidden="true" />
              <span>Security alerts are emailed automatically whenever a new device signs into your account.</span>
            </div>
          </section>
        )}

        {tab === 'Notifications' && (
          <section className="cp-panel cp-settings-block">
            <div className="cp-panel-title">
              <h2>
                <Bell size={20} aria-hidden="true" />
                Portal notifications
              </h2>
            </div>

            {[
              ['orders', 'Order updates', 'New orders and changes to delivery status'],
              ['requests', 'Inquiries', 'Updates to your founder requests'],
              ['drops', 'Saved brands', 'Reminders when live drops are ending soon'],
            ].map(([key, label, desc]) => (
              <div key={key} className="cp-line-row">
                <span className="cp-rowtext">
                  <strong>{label}</strong>
                  <small>{desc}</small>
                </span>
                <button
                  type="button"
                  className="cp-switch"
                  role="switch"
                  aria-checked={Boolean(alerts[key])}
                  aria-label={label}
                  onClick={() => toggleAlert(key)}
                >
                  <span />
                </button>
              </div>
            ))}

            <div className="cp-notice">
              <Bell size={17} aria-hidden="true" />
              <span>These preferences control what appears inside your notification bell in this browser.</span>
            </div>
          </section>
        )}

        {tab === 'Privacy' && (
          <div className="cp-cols">
            <section className="cp-panel">
              <div className="cp-panel-title">
                <h2>Your data rights</h2>
              </div>
              <form onSubmit={handleGrievance}>
                <p style={{ fontSize: 14, marginBottom: 14 }}>
                  Submit a data request or grievance under India’s DPDP Act, 2023 (7-day response SLA).
                </p>
                <label className="cp-field">
                  Request type
                  <select value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="access">Data access</option>
                    <option value="correction">Data correction</option>
                    <option value="erasure">Account erasure</option>
                    <option value="consent">Withdraw consent</option>
                    <option value="breach">Report breach</option>
                    <option value="other">Other grievance</option>
                  </select>
                </label>
                <label className="cp-field">
                  Subject
                  <input
                    required
                    minLength={4}
                    maxLength={120}
                    placeholder="Short subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </label>
                <label className="cp-field">
                  Details
                  <textarea
                    required
                    minLength={10}
                    maxLength={800}
                    placeholder="Describe your request clearly…"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </label>
                <div className="cp-btns cp-form-actions">
                  <button type="submit" className="cp-btn primary" disabled={submitting}>
                    {submitting ? 'Submitting…' : 'Submit DPDP request'}
                  </button>
                </div>
              </form>
            </section>

            <div className="cp-stack">
              <section className="cp-panel">
                <div className="cp-panel-title">
                  <h2>Data &amp; consent</h2>
                </div>
                <div className="cp-split">
                  <span>DPDP Consent</span>
                  <span className="cp-chip">{user?.consentStatus || 'Granted'}</span>
                </div>
                <button type="button" className="cp-btn full" onClick={handleExport}>
                  <Download size={16} aria-hidden="true" />
                  Download my data
                </button>
              </section>

              <section className="cp-panel">
                <div className="cp-panel-title">
                  <h2>Request history</h2>
                </div>
                {tickets.length === 0 ? (
                  <p style={{ fontSize: 14 }}>No data requests submitted yet.</p>
                ) : (
                  <div>
                    {tickets.map((t) => (
                      <div key={t.id} className="cp-line-row">
                        <span className="cp-glyph">
                          <FileText size={18} aria-hidden="true" />
                        </span>
                        <span className="cp-rowtext">
                          <strong>{t.subject}</strong>
                          <small>
                            {t.ticketCode} · {t.category}
                          </small>
                        </span>
                        <span className={`cp-chip ${getChipTone(t.status)}`}>{t.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </div>

      {confirmRevoke && (
        <CustomerModal title="Sign out other devices?" onClose={() => setConfirmRevoke(false)}>
          <p style={{ fontSize: 14.5 }}>
            This revokes all previous sessions on other browsers and phones. Your current browser stays signed in.
          </p>
          <div className="cp-btns cp-form-actions">
            <button type="button" className="cp-btn" onClick={() => setConfirmRevoke(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="cp-btn danger"
              disabled={revoking}
              onClick={handleRevokeAll}
            >
              {revoking ? 'Signing out…' : 'Sign out devices'}
            </button>
          </div>
        </CustomerModal>
      )}
    </div>
  )
}
