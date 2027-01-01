import {
  Bell,
  Building2,
  Download,
  FileText,
  Laptop,
  LogOut,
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
import { BrandModal } from '../../components/brand/BrandModal'
import { useAuth } from '../../hooks/useAuth'
import { useMarketplace } from '../../hooks/useMarketplace'
import {
  formatDateIN,
  formatTimeIST,
  getChipTone,
  getInitials,
  loadJsonStorage,
  saveJsonStorage,
} from '../../utils/customerPortalHelpers'

const TABS = ['Profile', 'Security', 'Notifications', 'Privacy']
const alertKey = (uid) => `es.bp.alerts.${uid || 'anon'}`

export function BrandSettingsPage() {
  const { user, logout, applySession, setSessionUser } = useAuth()
  const { backendStatus, showToast } = useMarketplace()
  const navigate = useNavigate()

  const [tab, setTab] = useState('Profile')
  const [nameInput, setNameInput] = useState(user?.name || '')
  const [savingName, setSavingName] = useState(false)
  const [loginHistory, setLoginHistory] = useState([])
  const [tickets, setTickets] = useState([])
  const [revoking, setRevoking] = useState(false)
  const [confirmRevoke, setConfirmRevoke] = useState(false)

  const [alertState, setAlertState] = useState(() => ({
    uid: user?.id || 'anon',
    prefs: loadJsonStorage(alertKey(user?.id), { auction: true, orders: true, leads: true }),
  }))
  const alerts =
    alertState.uid === (user?.id || 'anon')
      ? alertState.prefs
      : loadJsonStorage(alertKey(user?.id), { auction: true, orders: true, leads: true })

  const [category, setCategory] = useState('access')
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    if (backendStatus === 'connected' && user) {
      fetchMyGrievancesApi().then((list) => { if (active) setTickets(list || []) }).catch(() => {})
      getSecurityActivityApi().then((data) => { if (active) setLoginHistory(data?.loginHistory || []) }).catch(() => {})
    }
    return () => { active = false }
  }, [backendStatus, user])

  const toggleAlert = (key) => {
    const uid = user?.id || 'anon'
    const next = { ...alerts, [key]: !alerts[key] }
    setAlertState({ uid, prefs: next })
    saveJsonStorage(alertKey(user?.id), next)
    showToast('Notification preference saved.', 'info')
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

  const handleRevokeAll = async () => {
    setRevoking(true)
    try {
      const res = await revokeOtherSessionsApi()
      if (res?.token && res?.user) applySession(res.token, res.user)
      setConfirmRevoke(false)
      showToast('All other devices signed out.', 'success')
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
      a.download = `earlystage-brand-data-${(user?.id || 'user').slice(-6)}.json`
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

  const handleLogout = async () => {
    await logout()
    showToast('Signed out successfully.', 'info')
    navigate('/')
  }

  return (
    <div className="anim-in">
      <div className="bp-page-head">
        <div>
          <h1>Account settings</h1>
          <p>Manage your profile, sign-ins, notifications and privacy preferences.</p>
        </div>
      </div>

      <div className="bp-filters" role="tablist" aria-label="Settings sections" style={{ marginBottom: 20 }}>
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            className={`bp-filter ${tab === t ? 'selected' : ''}`}
            aria-selected={tab === t}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Profile' && (
        <div className="bp-cols">
          <section className="bp-panel">
            <div className="bp-panel-title">
              <h2>Profile details</h2>
              <span className="bp-chip blue">Brand Portal</span>
            </div>
            <div className="bp-identity">
              <span className="bp-avatar">
                {user?.avatar ? <img src={user.avatar} alt="" referrerPolicy="no-referrer" /> : getInitials(user?.name)}
              </span>
              <div>
                <h3>{user?.name || 'Founder'}</h3>
                <p>{user?.email}</p>
              </div>
            </div>
            <form onSubmit={handleSaveName}>
              <label className="bp-field">
                Full name
                <input required minLength={2} maxLength={80} value={nameInput} onChange={(e) => setNameInput(e.target.value)} />
              </label>
              <label className="bp-field">
                Email address (verified &amp; locked)
                <input value={user?.email || ''} disabled style={{ background: '#f5f6f8', color: '#647084' }} />
              </label>
              <div className="bp-split">
                <span>Sign-in method</span>
                <strong>{user?.authProvider === 'google' ? 'Google OAuth' : 'Email / OTP'}</strong>
              </div>
              <div className="bp-split">
                <span>Privacy consent</span>
                <span className="bp-chip">{user?.consentStatus || 'granted'} ({user?.consentVersion || 'dpdp-v1.0'})</span>
              </div>
              <div className="bp-btns bp-form-actions">
                <button type="submit" className="bp-btn primary" disabled={savingName}>
                  {savingName ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>
          </section>

          <div className="bp-stack">
            <section className="bp-panel">
              <div className="bp-panel-title"><h2>Business details</h2></div>
              <p style={{ fontSize: 14, marginBottom: 12 }}>
                Manage legal disclosures, GST, Razorpay/UPI payment links and India Post / courier APIs.
              </p>
              <Link to="/brand/profile" className="bp-btn full">
                <Building2 size={16} aria-hidden="true" />
                Open brand profile
              </Link>
            </section>
            <section className="bp-panel">
              <div className="bp-panel-title"><h2>Session</h2></div>
              <p style={{ fontSize: 14, marginBottom: 12 }}>Sign out from this browser session safely.</p>
              <button type="button" className="bp-btn sm" onClick={handleLogout}>
                <LogOut size={15} aria-hidden="true" /> Sign out
              </button>
            </section>
          </div>
        </div>
      )}

      {tab === 'Security' && (
        <section className="bp-panel bp-settings-block">
          <div className="bp-panel-title">
            <h2><ShieldCheck size={20} aria-hidden="true" /> Security &amp; login activity</h2>
            <button type="button" className="bp-btn sm" disabled={revoking} onClick={() => setConfirmRevoke(true)}>
              <LogOut size={14} aria-hidden="true" /> Sign out other devices
            </button>
          </div>
          <p style={{ fontSize: 14, marginBottom: 10 }}>
            Recent sign-ins showing devices, approximate locations, IP and IST time.
          </p>
          {loginHistory.length === 0 ? (
            <p style={{ fontSize: 14 }}>No recorded sign-ins yet.</p>
          ) : (
            loginHistory.map((item, idx) => {
              const isMobile = item.deviceType === 'Mobile' || item.deviceType === 'Tablet'
              const Icon = isMobile ? Smartphone : Laptop
              return (
                <div key={`${item.loggedAt}-${idx}`} className="bp-line-row" style={{ alignItems: 'flex-start' }}>
                  <span className="bp-glyph"><Icon size={18} aria-hidden="true" /></span>
                  <span className="bp-rowtext">
                    <strong style={{ whiteSpace: 'normal', overflow: 'visible', overflowWrap: 'anywhere' }}>
                      {item.deviceLabel || 'Unknown device'} · {item.method || 'Login'}
                    </strong>
                    <small style={{ whiteSpace: 'normal', overflow: 'visible', overflowWrap: 'anywhere', lineHeight: 1.45 }}>
                      {item.location || 'Approximate location unavailable'}
                      {item.ip ? ` · IP ${item.ip}` : ''}
                      <br />
                      {item.loggedAt ? `${formatDateIN(item.loggedAt, true)} · ${formatTimeIST(item.loggedAt)}` : ''}
                    </small>
                  </span>
                  {idx === 0 && <span className="bp-chip">Latest</span>}
                </div>
              )
            })
          )}
        </section>
      )}

      {tab === 'Notifications' && (
        <section className="bp-panel bp-settings-block">
          <div className="bp-panel-title"><h2>Portal notifications</h2></div>
          {[
            ['auction', 'Auction bids and results'],
            ['orders', 'New orders'],
            ['leads', 'Customer inquiries'],
          ].map(([key, label]) => (
            <div key={key} className="bp-line-row">
              <span className="bp-glyph"><Bell size={18} aria-hidden="true" /></span>
              <span className="bp-rowtext"><strong>{label}</strong></span>
              <button
                type="button"
                className="bp-switch"
                role="switch"
                aria-checked={Boolean(alerts[key])}
                aria-label={label}
                onClick={() => toggleAlert(key)}
              >
                <span />
              </button>
            </div>
          ))}
          <div className="bp-notice"><Bell size={16} /><span>Applies to your Brand Portal notification bell in this browser.</span></div>
        </section>
      )}

      {tab === 'Privacy' && (
        <div className="bp-cols">
          <section className="bp-panel">
            <div className="bp-panel-title"><h2>Your data rights</h2></div>
            <form onSubmit={handleGrievance}>
              <p style={{ fontSize: 14, marginBottom: 14 }}>Submit a data request or grievance under India’s DPDP Act, 2023 (7-day SLA).</p>
              <label className="bp-field">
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
              <label className="bp-field">
                Subject
                <input required minLength={4} maxLength={120} value={subject} onChange={(e) => setSubject(e.target.value)} />
              </label>
              <label className="bp-field">
                Details
                <textarea required minLength={10} maxLength={800} value={description} onChange={(e) => setDescription(e.target.value)} />
              </label>
              <div className="bp-btns bp-form-actions">
                <button type="submit" className="bp-btn primary" disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Submit DPDP request'}
                </button>
              </div>
            </form>
          </section>

          <div className="bp-stack">
            <section className="bp-panel">
              <div className="bp-panel-title"><h2>Data &amp; consent</h2></div>
              <div className="bp-split"><span>Consent</span><span className="bp-chip">{user?.consentStatus || 'Granted'}</span></div>
              <button type="button" className="bp-btn full" onClick={handleExport}>
                <Download size={16} /> Download my data
              </button>
            </section>
            <section className="bp-panel">
              <div className="bp-panel-title"><h2>Request history</h2></div>
              {tickets.length === 0 ? (
                <p style={{ fontSize: 14 }}>No data requests yet.</p>
              ) : (
                tickets.map((t) => (
                  <div key={t.id} className="bp-line-row">
                    <span className="bp-glyph"><FileText size={18} /></span>
                    <span className="bp-rowtext">
                      <strong>{t.subject}</strong>
                      <small>{t.ticketCode} · {t.category}</small>
                    </span>
                    <span className={`bp-chip ${getChipTone(t.status)}`}>{t.status}</span>
                  </div>
                ))
              )}
            </section>
          </div>
        </div>
      )}

      {confirmRevoke && (
        <BrandModal title="Sign out other devices?" onClose={() => setConfirmRevoke(false)}>
          <p style={{ fontSize: 14.5 }}>All other active sessions will be revoked immediately. This browser stays signed in.</p>
          <div className="bp-btns bp-form-actions">
            <button type="button" className="bp-btn" onClick={() => setConfirmRevoke(false)}>Cancel</button>
            <button type="button" className="bp-btn danger" disabled={revoking} onClick={handleRevokeAll}>
              {revoking ? 'Signing out…' : 'Sign out devices'}
            </button>
          </div>
        </BrandModal>
      )}
    </div>
  )
}
