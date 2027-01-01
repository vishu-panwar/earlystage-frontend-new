import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Lock,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  eraseUserApi,
  exportUserDataApi,
  fetchAdminGrievancesApi,
  fetchAdminUserDetailApi,
  fetchAdminUsersApi,
  fetchAuditLogsApi,
  revealUserPiiApi,
  updateAdminGrievanceApi,
  updateUserRoleApi,
  updateUserStatusApi,
} from '../../api/adminApi'
import { EmptyState } from '../../components/common/EmptyState'
import { useMarketplace } from '../../hooks/useMarketplace'

const AUDIT_FILTER_OPTIONS = [
  'all',
  'PII_REVEALED',
  'ROLE_UPDATED',
  'STATUS_UPDATED',
  'DATA_EXPORTED',
  'USER_ERASED',
  'GRIEVANCE_CREATED',
  'GRIEVANCE_UPDATED',
]

const DPDP_CONTROLS = [
  { label: 'Data Minimization (Sec. 6)', detail: 'Emails are masked by default (e.g. vi***@gmail.com); OAuth googleSub & passwordHash never leave the server.', status: 'Implemented' },
  { label: 'Purpose Limitation & Logging', detail: 'Revealing unmasked contact info requires a written lawful purpose (min 8 chars) and is logged immutably.', status: 'Implemented' },
  { label: 'Consent Tracking (Sec. 6 & 7)', detail: 'Stores consentStatus, version (dpdp-v1.0), purpose, and granted/withdrawn timestamps per user.', status: 'Implemented' },
  { label: 'Right to Access & Export (Sec. 11)', detail: 'Both Admins and Users (in Settings) can export a portable JSON archive of personal data.', status: 'Implemented' },
  { label: 'Right to Erasure / Anonymize (Sec. 12)', detail: 'Permanent anonymization removes name, email, avatar, saves, and scrubs PII in leads/enquiries.', status: 'Implemented' },
  { label: 'Grievance Redressal Queue (Sec. 13)', detail: 'Users can submit DPDP requests tracked with ticket codes and 7-day SLA due dates.', status: 'Implemented' },
  { label: 'Append-Only Audit Trail (Sec. 8)', detail: 'AuditLog blocks mutations via Mongoose pre-hooks and stores hashed IP addresses only.', status: 'Implemented' },
  { label: 'Legal Counsel / Officer Review', detail: 'Publish a Grievance Officer email, review Privacy Policy text, define CERT-In/DPB breach SOP, and add age-gating (Sec. 9) before public launch.', status: 'Action Required' },
]

function fmtDate(val) {
  if (!val) return '—'
  return new Date(val).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function AdminUsersPage() {
  const [params, setParams] = useSearchParams()
  const initialTab = params.get('tab') || 'users'
  const { showToast } = useMarketplace()

  const [tab, setTab] = useState(initialTab)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [consentFilter, setConsentFilter] = useState('all')
  const [providerFilter, setProviderFilter] = useState('all')

  const [selectedUserId, setSelectedUserId] = useState(null)
  const [detail, setDetail] = useState(null)
  const [revealedEmail, setRevealedEmail] = useState('')
  const [revealReason, setRevealReason] = useState('')
  const [roleDraft, setRoleDraft] = useState('customer')
  const [roleReason, setRoleReason] = useState('')
  const [statusDraft, setStatusDraft] = useState('active')
  const [statusReason, setStatusReason] = useState('')
  const [eraseConfirm, setEraseConfirm] = useState('')
  const [eraseReason, setEraseReason] = useState('')
  const [busy, setBusy] = useState(false)

  const [logs, setLogs] = useState([])
  const [logActionFilter, setLogActionFilter] = useState('all')
  const [grievances, setGrievances] = useState([])
  const [gDrafts, setGDrafts] = useState({})

  const switchTab = (next) => {
    setTab(next)
    setParams(next === 'users' ? {} : { tab: next }, { replace: true })
  }

  const loadUsers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetchAdminUsersApi({
        q: query,
        role: roleFilter,
        status: statusFilter,
        consent: consentFilter,
        provider: providerFilter,
      })
      setUsers(res.users || [])
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not load users.', 'error')
    } finally {
      setLoading(false)
    }
  }, [query, roleFilter, statusFilter, consentFilter, providerFilter, showToast])

  useEffect(() => {
    let active = true
    if (tab === 'users') {
      const t = setTimeout(() => {
        if (active) loadUsers()
      }, 150)
      return () => {
        active = false
        clearTimeout(t)
      }
    }
    if (tab === 'audit') {
      fetchAuditLogsApi(logActionFilter)
        .then((list) => {
          if (active) setLogs(list)
        })
        .catch(() => {})
    }
    if (tab === 'grievances') {
      fetchAdminGrievancesApi()
        .then((list) => {
          if (active) setGrievances(list)
        })
        .catch(() => {})
    }
    return () => {
      active = false
    }
  }, [tab, logActionFilter, loadUsers])

  const openUserDetail = async (id) => {
    setSelectedUserId(id)
    setDetail(null)
    setRevealedEmail('')
    setRevealReason('')
    setRoleReason('')
    setStatusReason('')
    setEraseConfirm('')
    setEraseReason('')
    try {
      const data = await fetchAdminUserDetailApi(id)
      setDetail(data)
      setRoleDraft(data.user.role || 'customer')
      setStatusDraft(data.user.accountStatus || 'active')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not load user profile.', 'error')
      setSelectedUserId(null)
    }
  }

  const refreshDetail = async (id) => {
    const data = await fetchAdminUserDetailApi(id)
    setDetail(data)
    await loadUsers()
  }

  const handleReveal = async (e) => {
    e.preventDefault()
    if (!selectedUserId) return
    setBusy(true)
    try {
      const res = await revealUserPiiApi(selectedUserId, revealReason)
      setRevealedEmail(res.email)
      setRevealReason('')
      showToast('Contact email revealed & logged in DPDP Audit Trail.', 'info')
      await refreshDetail(selectedUserId)
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not reveal email.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleRoleUpdate = async (e) => {
    e.preventDefault()
    if (!selectedUserId) return
    setBusy(true)
    try {
      await updateUserRoleApi(selectedUserId, roleDraft, roleReason)
      setRoleReason('')
      showToast('User role updated & logged.', 'success')
      await refreshDetail(selectedUserId)
    } catch (err) {
      showToast(err.response?.data?.error || 'Role update failed.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleStatusUpdate = async (e) => {
    e.preventDefault()
    if (!selectedUserId) return
    setBusy(true)
    try {
      await updateUserStatusApi(selectedUserId, statusDraft, statusReason)
      setStatusReason('')
      showToast('Account status updated & logged.', 'success')
      await refreshDetail(selectedUserId)
    } catch (err) {
      showToast(err.response?.data?.error || 'Status update failed.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleExport = async () => {
    if (!selectedUserId) return
    try {
      const blob = await exportUserDataApi(selectedUserId)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `dpdp-export-${selectedUserId.slice(-6)}.json`
      a.click()
      URL.revokeObjectURL(url)
      showToast('DPDP Sec. 11 data archive exported & logged.', 'success')
      await refreshDetail(selectedUserId)
    } catch (err) {
      showToast(err.response?.data?.error || 'Export failed.', 'error')
    }
  }

  const handleErase = async (e) => {
    e.preventDefault()
    if (!selectedUserId) return
    setBusy(true)
    try {
      await eraseUserApi(selectedUserId, eraseConfirm, eraseReason)
      setEraseConfirm('')
      setEraseReason('')
      setRevealedEmail('')
      showToast('User PII permanently anonymized per DPDP Sec. 12.', 'success')
      await refreshDetail(selectedUserId)
    } catch (err) {
      showToast(err.response?.data?.error || 'Erasure failed.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleGrievanceUpdate = async (ticket) => {
    const draft = gDrafts[ticket.id] || {
      status: ticket.status,
      resolutionNote: ticket.resolutionNote || '',
    }
    try {
      const updated = await updateAdminGrievanceApi(ticket.id, draft)
      setGrievances((prev) => prev.map((g) => (g.id === ticket.id ? updated : g)))
      showToast(`Ticket ${ticket.ticketCode} updated.`, 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Update failed.', 'error')
    }
  }

  return (
    <div className="anim-in">
      <div className="dash-header">
        <div>
          <span className="kicker" style={{ color: '#8a5d06', marginBottom: 4 }}>
            <ShieldCheck size={13} aria-hidden="true" /> DPDP Act, 2023 Governed Console
          </span>
          <h1>User Management</h1>
          <p>Data-minimized user directory, audited PII access, consent records, Data Principal rights &amp; immutable audit logs.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="role-tabs" role="tablist" aria-label="User management sections">
        <button type="button" role="tab" aria-selected={tab === 'users'} className={`role-tab ${tab === 'users' ? 'active' : ''}`} onClick={() => switchTab('users')}>
          <Users size={15} aria-hidden="true" /> User Directory
        </button>
        <button type="button" role="tab" aria-selected={tab === 'grievances'} className={`role-tab ${tab === 'grievances' ? 'active' : ''}`} onClick={() => switchTab('grievances')}>
          <Lock size={15} aria-hidden="true" /> Grievances &amp; Rights
        </button>
        <button type="button" role="tab" aria-selected={tab === 'audit'} className={`role-tab ${tab === 'audit' ? 'active' : ''}`} onClick={() => switchTab('audit')}>
          <FileText size={15} aria-hidden="true" /> Audit Log
        </button>
        <button type="button" role="tab" aria-selected={tab === 'dpdp'} className={`role-tab ${tab === 'dpdp' ? 'active' : ''}`} onClick={() => switchTab('dpdp')}>
          <ShieldCheck size={15} aria-hidden="true" /> DPDP Safeguards
        </button>
      </div>

      {/* DIRECTORY TAB */}
      {tab === 'users' && (
        <>
          <div className="notice-box" style={{ marginBottom: 18, background: 'var(--amber-soft)', borderColor: 'var(--amber-border)', color: '#5c4106' }}>
            <Lock size={17} style={{ flexShrink: 0 }} aria-hidden="true" />
            <span>
              <strong>DPDP Data Minimization Active:</strong> Contact emails are masked by default. Revealing PII, changing roles, suspending accounts, exporting archives, or erasing users requires a stated lawful purpose and is recorded in the immutable Audit Log.
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
            <div className="search-box" style={{ width: 250 }}>
              <Search size={15} className="search-box-icon" aria-hidden="true" />
              <input
                type="search"
                placeholder="Search name or email…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} aria-label="Filter role" style={{ borderRadius: 99, height: 42, padding: '0 14px', fontSize: 13.5 }}>
              <option value="all">All roles</option>
              <option value="brand">Brand</option>
              <option value="customer">Customer</option>
              <option value="admin">Admin</option>
              <option value="unassigned">Unassigned</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter status" style={{ borderRadius: 99, height: 42, padding: '0 14px', fontSize: 13.5 }}>
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="erasure_requested">Erasure requested</option>
              <option value="erased">Erased</option>
            </select>
            <select value={consentFilter} onChange={(e) => setConsentFilter(e.target.value)} aria-label="Filter consent" style={{ borderRadius: 99, height: 42, padding: '0 14px', fontSize: 13.5 }}>
              <option value="all">All consent</option>
              <option value="granted">Granted</option>
              <option value="withdrawn">Withdrawn</option>
            </select>
            <select value={providerFilter} onChange={(e) => setProviderFilter(e.target.value)} aria-label="Filter provider" style={{ borderRadius: 99, height: 42, padding: '0 14px', fontSize: 13.5 }}>
              <option value="all">All providers</option>
              <option value="google">Google OAuth</option>
              <option value="local">Email / Password</option>
            </select>
          </div>

          <section className="dash-card" style={{ padding: 0, overflow: 'hidden' }}>
            {loading ? (
              <p style={{ padding: 24, color: 'var(--gray)' }}>Loading directory…</p>
            ) : users.length === 0 ? (
              <div style={{ padding: 24 }}>
                <EmptyState icon={Users} title="No matching users" description="Adjust your filters or search query." />
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="dash-table" style={{ minWidth: 820 }}>
                  <thead>
                    <tr>
                      <th style={{ paddingLeft: 20 }}>User</th>
                      <th>Role</th>
                      <th>Auth</th>
                      <th>Consent</th>
                      <th>Status</th>
                      <th>Activity</th>
                      <th>Joined</th>
                      <th style={{ paddingRight: 20 }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td style={{ paddingLeft: 20 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span className={`user-avatar ${u.role || ''}`} style={{ width: 34, height: 34 }}>
                              {u.avatar ? (
                                <img src={u.avatar} alt="" referrerPolicy="no-referrer" />
                              ) : (
                                (u.name || 'U').charAt(0).toUpperCase()
                              )}
                            </span>
                            <div>
                              <strong style={{ display: 'block', fontSize: 14 }}>{u.name}</strong>
                              <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{u.emailMasked}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${u.role === 'customer' ? 'badge-green' : u.role === 'admin' ? 'badge-amber' : u.role === 'brand' ? '' : 'badge-neutral'}`} style={{ textTransform: 'capitalize' }}>
                            {u.role || 'Unassigned'}
                          </span>
                        </td>
                        <td style={{ fontSize: 13, textTransform: 'capitalize', color: 'var(--gray)' }}>{u.authProvider}</td>
                        <td>
                          <span className={`badge ${u.consentStatus === 'granted' ? 'badge-green' : 'badge-red'}`} style={{ textTransform: 'capitalize' }}>
                            {u.consentStatus}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${u.accountStatus === 'active' ? 'badge-green' : u.accountStatus === 'erasure_requested' ? 'badge-amber' : 'badge-red'}`}>
                            {u.accountStatus.replace('_', ' ')}
                          </span>
                        </td>
                        <td style={{ fontSize: 12.5, color: 'var(--gray)' }}>
                          {u.counts ? `${u.counts.listings}L · ${u.counts.enquiries}S · ${u.counts.interests}I` : '—'}
                        </td>
                        <td style={{ fontSize: 12.5, color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                        </td>
                        <td style={{ paddingRight: 20 }}>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => openUserDetail(u.id)}>
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          <p className="field-hint" style={{ marginTop: 10 }}>
            Activity key: <strong>L</strong> = Brand listings · <strong>S</strong> = Service enquiries · <strong>I</strong> = Interest notes.
          </p>
        </>
      )}

      {/* GRIEVANCES TAB */}
      {tab === 'grievances' && (
        grievances.length > 0 ? (
          <div className="stack-list">
            {grievances.map((t) => {
              const d = gDrafts[t.id] || { status: t.status, resolutionNote: t.resolutionNote || '' }
              return (
                <article key={t.id} className="dash-card" style={{ display: 'grid', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong>{t.ticketCode}</strong>
                        <span className="badge badge-neutral" style={{ textTransform: 'uppercase' }}>{t.category}</span>
                        <span className={`badge ${t.status === 'Resolved' ? 'badge-green' : t.status === 'In Review' ? 'badge-amber' : 'badge-red'}`}>{t.status}</span>
                      </div>
                      <h3 style={{ marginTop: 6 }}>{t.subject}</h3>
                      <p style={{ fontSize: 13, color: 'var(--muted)' }}>
                        From {t.userLabel} · SLA due {fmtDate(t.slaDueAtMs)}
                      </p>
                    </div>
                  </div>
                  <p style={{ fontSize: 14.5 }}>{t.description}</p>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 10, borderTop: '1px solid var(--line)' }}>
                    <select value={d.status} onChange={(e) => setGDrafts((p) => ({ ...p, [t.id]: { ...d, status: e.target.value } }))}>
                      <option value="Open">Open</option>
                      <option value="In Review">In Review</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Resolution note…"
                      value={d.resolutionNote}
                      onChange={(e) => setGDrafts((p) => ({ ...p, [t.id]: { ...d, resolutionNote: e.target.value } }))}
                      style={{ flex: 1, minWidth: 220 }}
                    />
                    <button type="button" className="btn btn-sm" onClick={() => handleGrievanceUpdate(t)}>
                      Update Ticket
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <EmptyState icon={CheckCircle2} title="No DPDP grievances or requests" description="User data-correction, erasure, and grievance requests submitted from Settings appear here with a 7-day SLA." />
        )
      )}

      {/* AUDIT LOG TAB */}
      {tab === 'audit' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <select value={logActionFilter} onChange={(e) => setLogActionFilter(e.target.value)} aria-label="Filter audit action" style={{ borderRadius: 99, height: 40, padding: '0 14px', fontSize: 13.5 }}>
              {AUDIT_FILTER_OPTIONS.map((a) => (
                <option key={a} value={a}>{a === 'all' ? 'All audit actions' : a}</option>
              ))}
            </select>
            <span className="badge badge-neutral">Append-only · Immutable · IP hashed</span>
          </div>

          <section className="dash-card" style={{ padding: 0, overflow: 'hidden' }}>
            {logs.length === 0 ? (
              <p style={{ padding: 24, color: 'var(--gray)' }}>No audit entries recorded for this filter yet.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="dash-table" style={{ minWidth: 740 }}>
                  <thead>
                    <tr>
                      <th style={{ paddingLeft: 20 }}>Timestamp</th>
                      <th>Action</th>
                      <th>Actor</th>
                      <th>Target</th>
                      <th>Reason / Purpose</th>
                      <th style={{ paddingRight: 20 }}>IP Hash</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((l) => (
                      <tr key={l.id}>
                        <td style={{ paddingLeft: 20, fontSize: 12.5, whiteSpace: 'nowrap' }}>{fmtDate(l.createdAtMs)}</td>
                        <td><span className="badge badge-neutral" style={{ fontSize: 11 }}>{l.action}</span></td>
                        <td style={{ fontSize: 13 }}>{l.actorLabel}</td>
                        <td style={{ fontSize: 13 }}>{l.targetLabel || '—'}</td>
                        <td style={{ fontSize: 13, color: 'var(--gray)' }}>{l.reason || '—'}</td>
                        <td style={{ paddingRight: 20, fontSize: 11.5, fontFamily: 'monospace', color: 'var(--muted)' }}>{l.ipHash || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {/* DPDP SAFEGUARDS TAB */}
      {tab === 'dpdp' && (
        <div className="stack-list">
          {DPDP_CONTROLS.map((c) => (
            <article key={c.label} className="listing-row-card">
              <div>
                <h3>{c.label}</h3>
                <p style={{ marginTop: 4, fontSize: 14.5 }}>{c.detail}</p>
              </div>
              <span className={`badge ${c.status === 'Implemented' ? 'badge-green' : 'badge-amber'}`}>
                {c.status}
              </span>
            </article>
          ))}
        </div>
      )}

      {/* USER DETAIL MODAL */}
      {selectedUserId && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="user-detail-title" onClick={() => setSelectedUserId(null)}>
          <div className="svc-modal" style={{ width: 'min(640px, 100%)' }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="svc-modal-close" aria-label="Close user detail" onClick={() => setSelectedUserId(null)}>
              <X size={18} />
            </button>
            <div className="svc-modal-body" style={{ display: 'grid', gap: 18 }}>
              {!detail ? (
                <p>Loading user record…</p>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span className={`user-avatar ${detail.user.role || ''}`} style={{ width: 48, height: 48, fontSize: 18 }}>
                      {detail.user.avatar ? (
                        <img src={detail.user.avatar} alt="" referrerPolicy="no-referrer" />
                      ) : (
                        (detail.user.name || 'U').charAt(0).toUpperCase()
                      )}
                    </span>
                    <div>
                      <h2 id="user-detail-title" style={{ margin: 0, padding: 0 }}>{detail.user.name}</h2>
                      <p style={{ fontSize: 14, color: 'var(--gray)' }}>
                        {revealedEmail ? <strong>{revealedEmail}</strong> : detail.user.emailMasked}
                        {' '}· {detail.user.authProvider}
                      </p>
                      <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                        <span className="badge">{detail.user.role || 'unassigned'}</span>
                        <span className={`badge ${detail.user.accountStatus === 'active' ? 'badge-green' : 'badge-red'}`}>{detail.user.accountStatus}</span>
                        <span className={`badge ${detail.user.consentStatus === 'granted' ? 'badge-green' : 'badge-amber'}`}>Consent: {detail.user.consentStatus} ({detail.user.consentVersion})</span>
                      </div>
                    </div>
                  </div>

                  {/* Audited PII Reveal */}
                  {!revealedEmail && detail.user.accountStatus !== 'erased' && (
                    <form onSubmit={handleReveal} style={{ padding: 14, borderRadius: 14, background: 'var(--paper)', border: '1px solid var(--line)', display: 'grid', gap: 8 }}>
                      <strong style={{ fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Eye size={15} aria-hidden="true" /> Reveal full email (Audited)
                      </strong>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <input
                          type="text"
                          required
                          minLength={8}
                          placeholder="Lawful reason (e.g. Support ticket verification)"
                          value={revealReason}
                          onChange={(e) => setRevealReason(e.target.value)}
                          style={{ flex: 1, minWidth: 200, padding: '8px 12px', fontSize: 13.5 }}
                        />
                        <button type="submit" className="btn btn-secondary btn-sm" disabled={busy}>
                          Reveal &amp; Log
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Role & Status Controls */}
                  {detail.user.accountStatus !== 'erased' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <form onSubmit={handleRoleUpdate} style={{ padding: 14, borderRadius: 14, border: '1px solid var(--line)', display: 'grid', gap: 8 }}>
                        <strong style={{ fontSize: 13.5 }}>Change Role</strong>
                        <select value={roleDraft} onChange={(e) => setRoleDraft(e.target.value)}>
                          <option value="brand">Brand / Founder</option>
                          <option value="customer">Customer</option>
                          <option value="admin">Admin</option>
                        </select>
                        <input type="text" required minLength={5} placeholder="Reason (required)" value={roleReason} onChange={(e) => setRoleReason(e.target.value)} style={{ fontSize: 13, padding: '8px 10px' }} />
                        <button type="submit" className="btn btn-sm" disabled={busy}>Save Role</button>
                      </form>

                      <form onSubmit={handleStatusUpdate} style={{ padding: 14, borderRadius: 14, border: '1px solid var(--line)', display: 'grid', gap: 8 }}>
                        <strong style={{ fontSize: 13.5 }}>Account Status</strong>
                        <select value={statusDraft} onChange={(e) => setStatusDraft(e.target.value)}>
                          <option value="active">Active</option>
                          <option value="suspended">Suspended (revokes session)</option>
                          <option value="erasure_requested">Erasure Requested</option>
                        </select>
                        <input type="text" required minLength={5} placeholder="Reason (required)" value={statusReason} onChange={(e) => setStatusReason(e.target.value)} style={{ fontSize: 13, padding: '8px 10px' }} />
                        <button type="submit" className="btn btn-secondary btn-sm" disabled={busy}>Update Status</button>
                      </form>
                    </div>
                  )}

                  {/* Data Principal Rights */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, padding: 14, borderRadius: 14, background: 'var(--blue-soft)', border: '1px solid #cce0ff' }}>
                    <div>
                      <strong style={{ fontSize: 13.5, display: 'block', color: '#1743a8' }}>DPDP Sec. 11 · Right to Access</strong>
                      <span style={{ fontSize: 12.5, color: '#2b4f99' }}>Download portable JSON archive (logged in Audit Trail).</span>
                    </div>
                    <button type="button" className="btn btn-sm" onClick={handleExport}>
                      <Download size={14} aria-hidden="true" /> Export JSON
                    </button>
                  </div>

                  {/* Right to Erasure */}
                  {detail.user.accountStatus !== 'erased' && (
                    <form onSubmit={handleErase} style={{ padding: 14, borderRadius: 14, background: 'var(--red-soft)', border: '1px solid rgba(217,56,41,0.25)', display: 'grid', gap: 8 }}>
                      <strong style={{ fontSize: 13.5, color: '#9e2418', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Trash2 size={15} aria-hidden="true" /> DPDP Sec. 12 · Permanent Erasure / Anonymization
                      </strong>
                      <p style={{ fontSize: 12.5, color: '#7b1d14' }}>
                        Irreversibly removes name, email, avatar, saved items &amp; scrubs personal identifiers from leads/enquiries.
                      </p>
                      <input type="text" required minLength={8} placeholder="Erasure reason / ticket ID" value={eraseReason} onChange={(e) => setEraseReason(e.target.value)} style={{ fontSize: 13, padding: '8px 10px' }} />
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <input type="text" required placeholder="Type ERASE to confirm" value={eraseConfirm} onChange={(e) => setEraseConfirm(e.target.value)} style={{ flex: 1, fontSize: 13, padding: '8px 10px' }} />
                        <button type="submit" className="btn btn-danger btn-sm" disabled={busy || eraseConfirm !== 'ERASE'}>
                          Erase PII
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Per-user audit log */}
                  {detail.auditLogs?.length > 0 && (
                    <div>
                      <strong style={{ fontSize: 13.5, display: 'block', marginBottom: 8 }}>Recent audit events for this user</strong>
                      <div style={{ display: 'grid', gap: 6, maxHeight: 160, overflowY: 'auto' }}>
                        {detail.auditLogs.map((l) => (
                          <div key={l.id} style={{ fontSize: 12, padding: '7px 10px', borderRadius: 8, background: 'var(--paper)', border: '1px solid var(--line)' }}>
                            <strong>{l.action}</strong> · {fmtDate(l.createdAtMs)} · {l.reason}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
