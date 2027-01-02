import { Check, ShieldAlert, Wrench } from 'lucide-react'
import { useEffect, useState } from 'react'
import { fetchAdminSiteApi, saveAdminSiteRulesApi } from '../../api/adminProApi'
import { useMarketplace } from '../../hooks/useMarketplace'

const DEFAULT_MSG =
  'We are performing scheduled maintenance. Browsing stays open — checkout will be back shortly.'

export function AdminSiteControlsPage() {
  const { showToast } = useMarketplace()
  const [maintenanceMode, setMaintenanceMode] = useState(false)
  const [maintenanceMessage, setMaintenanceMessage] = useState(DEFAULT_MSG)
  const [maintenanceEta, setMaintenanceEta] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchAdminSiteApi()
      .then((res) => {
        const r = res?.rules || {}
        setMaintenanceMode(Boolean(r.maintenanceMode))
        setMaintenanceMessage(r.maintenanceMessage || DEFAULT_MSG)
        setMaintenanceEta(r.maintenanceEta || '')
      })
      .catch(() => showToast('Could not load maintenance controls.', 'error'))
      .finally(() => setLoading(false))
  }, [showToast])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await saveAdminSiteRulesApi({
        maintenanceMode,
        maintenanceMessage: maintenanceMessage.trim() || DEFAULT_MSG,
        maintenanceEta: maintenanceEta.trim(),
      })
      setMaintenanceMode(Boolean(res.rules?.maintenanceMode))
      setMaintenanceMessage(res.rules?.maintenanceMessage || DEFAULT_MSG)
      setMaintenanceEta(res.rules?.maintenanceEta || '')
      showToast(
        res.rules?.maintenanceMode
          ? 'Maintenance mode enabled across the storefront.'
          : 'Maintenance mode disabled — site is fully live.',
        res.rules?.maintenanceMode ? 'info' : 'success'
      )
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update maintenance settings.', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="ap-card">Loading Maintenance Controls…</div>

  const previewText = [maintenanceMessage.trim() || DEFAULT_MSG, maintenanceEta.trim() ? `Expected back: ${maintenanceEta.trim()}` : '']
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="anim-in">
      <div className="ap-page-head">
        <div>
          <h1>Site Controls</h1>
          <p>Manage storefront maintenance mode, custom visitor banner text, and expected return time.</p>
        </div>
        <span className={`ap-pill ${maintenanceMode ? 'gold' : 'green'}`}>
          {maintenanceMode ? 'Maintenance ON' : 'Live & Operational'}
        </span>
      </div>

      <form onSubmit={handleSave} className="ap-grid-2">
        <section className="ap-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="ap-card-head" style={{ marginBottom: 0 }}>
            <h2>
              <Wrench size={17} color="var(--ap-blue)" aria-hidden="true" />
              Maintenance Mode
            </h2>
          </div>

          <label className="ap-toggle-row" style={{ borderTop: '1px solid #edf0f5', paddingTop: 14 }}>
            <span>
              <strong>Enable maintenance mode</strong>
              <small>Shows a maintenance notice banner across the public storefront and pauses customer checkout (admin access stays open).</small>
            </span>
            <span className="ap-switch">
              <input
                type="checkbox"
                checked={maintenanceMode}
                onChange={(e) => setMaintenanceMode(e.target.checked)}
              />
              <i />
            </span>
          </label>

          <div className="ap-field">
            <label htmlFor="maint-msg">Banner message</label>
            <textarea
              id="maint-msg"
              rows={3}
              maxLength={240}
              value={maintenanceMessage}
              onChange={(e) => setMaintenanceMessage(e.target.value)}
              placeholder={DEFAULT_MSG}
            />
          </div>

          <div className="ap-field">
            <label htmlFor="maint-eta">Estimated return time (optional)</label>
            <input
              id="maint-eta"
              type="text"
              maxLength={80}
              value={maintenanceEta}
              onChange={(e) => setMaintenanceEta(e.target.value)}
              placeholder="e.g. Today by 6:00 PM IST"
            />
          </div>

          <div style={{ paddingTop: 6 }}>
            <button type="submit" className="ap-btn ap-btn-primary" disabled={saving}>
              <Check size={15} aria-hidden="true" />
              {saving ? 'Saving…' : 'Save maintenance settings'}
            </button>
          </div>
        </section>

        <section className="ap-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="ap-card-head" style={{ marginBottom: 0 }}>
            <h2>
              <ShieldAlert size={17} color="#9a6400" aria-hidden="true" />
              Live Banner Preview
            </h2>
          </div>

          <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-muted)' }}>
            {maintenanceMode
              ? 'This banner is currently active for visitors on earlystage.in.'
              : 'Preview of what visitors will see when you turn maintenance mode ON.'}
          </p>

          <div
            role="status"
            style={{
              background: '#fff1c2',
              color: '#6b4500',
              border: '1px solid #f0d78c',
              borderRadius: 12,
              padding: '12px 16px',
              fontSize: 13,
              fontWeight: 680,
              textAlign: 'center',
              opacity: maintenanceMode ? 1 : 0.72,
            }}
          >
            {previewText}
          </div>

          <div
            style={{
              padding: '12px 14px',
              borderRadius: 12,
              background: 'var(--ap-sub)',
              border: '1px solid var(--ap-line)',
              fontSize: 12.5,
              color: 'var(--ap-muted)',
              display: 'grid',
              gap: 6,
            }}
          >
            <strong style={{ color: 'var(--ap-ink)' }}>What happens when Maintenance Mode is ON:</strong>
            <span>• Public browsing stays accessible with the amber notice banner at the top.</span>
            <span>• Customer checkout returns HTTP 503 with a clear maintenance message.</span>
            <span>• Admin accounts keep full access to test and verify the platform.</span>
            <span>• Changes are logged automatically in the DPDP Audit Log.</span>
          </div>
        </section>
      </form>
    </div>
  )
}
