import { DatabaseBackup, Download, FileText, History, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchAuditLogsApi } from '../../api/adminApi'
import { exportAdminBackupApi } from '../../api/adminProApi'
import { useMarketplace } from '../../hooks/useMarketplace'

export function AdminBackupsPage() {
  const { showToast } = useMarketplace()
  const [logs, setLogs] = useState([])
  const [reason, setReason] = useState('')
  const [exporting, setExporting] = useState(false)

  const load = useCallback(() => {
    fetchAuditLogsApi('all')
      .then((rows) => setLogs(rows))
      .catch(() => {})
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleBackup = async (e) => {
    e.preventDefault()
    if (reason.trim().length < 5) return
    setExporting(true)
    try {
      const blob = await exportAdminBackupApi(reason.trim())
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `earlystage-backup-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setReason('')
      showToast('Sanitized JSON backup downloaded (no secrets/hashes included).', 'success')
      load()
    } catch (err) {
      showToast(err.response?.data?.error || 'Backup export failed.', 'error')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="anim-in">
      <div className="ap-page-head">
        <div>
          <h1>Backups &amp; Activity</h1>
          <p>Download sanitized platform JSON snapshots, recover website versions, and inspect the DPDP audit log.</p>
        </div>
        <div className="ap-actions">
          <Link to="/admin/studio" className="ap-btn">
            <History size={15} /> Website versions
          </Link>
          <button type="button" className="ap-btn" onClick={load}>
            <RefreshCw size={15} /> Refresh log
          </button>
        </div>
      </div>

      <div className="ap-grid-2">
        <section className="ap-card">
          <div className="ap-card-head">
            <h2><DatabaseBackup size={17} color="var(--ap-blue)" /> Export sanitized JSON backup</h2>
          </div>
          <p style={{ fontSize: 13, color: 'var(--ap-muted)', marginTop: 0 }}>
            Includes Website CMS, listings, brand registry records, coupons, orders, returns, service enquiries, and course requests. Password hashes, JWT tokens, SMTP/API secrets, and raw customer emails are automatically excluded.
          </p>
          <form className="ap-form" onSubmit={handleBackup}>
            <div className="ap-field">
              <label>Export reason (required for audit trail)</label>
              <input
                required
                minLength={5}
                placeholder="e.g. Monthly operations backup archive"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
            <div>
              <button type="submit" className="ap-btn ap-btn-primary" disabled={exporting}>
                <Download size={15} /> {exporting ? 'Preparing snapshot…' : 'Download JSON snapshot'}
              </button>
            </div>
          </form>
        </section>

        <section className="ap-card">
          <div className="ap-card-head">
            <h2><FileText size={17} color="#07805b" /> Compliance &amp; recovery notes</h2>
          </div>
          <div className="ap-need-list">
            <div className="ap-need-item">
              <span style={{ flex: 1, fontWeight: 500 }}>Every backup export, PII reveal, role edit, and refund decision is permanently logged below.</span>
            </div>
            <div className="ap-need-item">
              <span style={{ flex: 1, fontWeight: 500 }}>Use MongoDB Atlas Automated Backups for full disaster recovery of user accounts and binary uploads.</span>
            </div>
            <Link to="/admin/users?tab=audit" className="ap-need-item">
              <span>Open filtered Audit Log in User Console</span>
              <b>→</b>
            </Link>
          </div>
        </section>
      </div>

      <section className="ap-card">
        <div className="ap-card-head">
          <h2>Full DPDP &amp; Admin Audit Log ({logs.length})</h2>
        </div>
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th>Time (IST)</th>
                <th>Action</th>
                <th>Actor</th>
                <th>Target</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td style={{ whiteSpace: 'nowrap', fontSize: 12.5 }}>
                    {l.createdAtMs ? new Date(l.createdAtMs).toLocaleString('en-IN') : '—'}
                  </td>
                  <td><span className="ap-pill blue">{l.action}</span></td>
                  <td>{l.actorLabel}</td>
                  <td>{l.targetLabel || '—'}</td>
                  <td style={{ fontSize: 12.5, color: 'var(--ap-muted)' }}>{l.reason || '—'}</td>
                </tr>
              ))}
              {!logs.length && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--ap-muted)', padding: 26 }}>
                    No audit log entries recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
