import { Check, Clock, FastForward, RotateCcw, ShieldAlert, Wrench } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  fetchAdminSiteApi,
  saveAdminSiteRulesApi,
  updateAdminClockApi,
} from '../../api/adminProApi'
import { useSiteConfig } from '../../context/siteConfigStore'
import { useMarketplace } from '../../hooks/useMarketplace'

const DEFAULT_MSG =
  'We are performing scheduled maintenance. Browsing stays open — checkout will be back shortly.'

const CLOCK_PRESETS = [
  { id: 'live', label: 'Real Time (Live IST)', tone: 'primary' },
  { id: 'bidding_open', label: 'Bidding Open (11:30 AM)', tone: '' },
  { id: 'pre_reveal', label: 'Pre-Reveal Locked (4:30 PM)', tone: '' },
  { id: 'reveal_countdown', label: '5:00 PM · 1-Min Countdown', tone: '' },
  { id: 'reveal_10s', label: '5:00:50 PM · Boom in 10s!', tone: '' },
  { id: 'bidding_over', label: '5:05 PM · Next 20 Revealed', tone: '' },
  { id: 'sub_hour', label: '−1 Hour', tone: '' },
  { id: 'add_hour', label: '+1 Hour', tone: '' },
  { id: 'add_6h', label: '+6 Hours', tone: '' },
  { id: 'add_day', label: '+1 Day', tone: '' },
]

export function AdminSiteControlsPage() {
  const { showToast, now, windowInfo } = useMarketplace()
  const { refreshSiteConfig } = useSiteConfig()
  const [maintenanceMode, setMaintenanceMode] = useState(false)
  const [maintenanceMessage, setMaintenanceMessage] = useState(DEFAULT_MSG)
  const [maintenanceEta, setMaintenanceEta] = useState('')
  const [clockControl, setClockControl] = useState({ mode: 'live', offsetMs: 0, preset: 'live' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [clockBusy, setClockBusy] = useState('')

  useEffect(() => {
    fetchAdminSiteApi()
      .then((res) => {
        const r = res?.rules || {}
        setMaintenanceMode(Boolean(r.maintenanceMode))
        setMaintenanceMessage(r.maintenanceMessage || DEFAULT_MSG)
        setMaintenanceEta(r.maintenanceEta || '')
        if (res?.clockControl) setClockControl(res.clockControl)
      })
      .catch(() => showToast('Could not load site controls.', 'error'))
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
      await refreshSiteConfig()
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

  const applyClockPreset = async (presetId, label) => {
    setClockBusy(presetId)
    try {
      const res = await updateAdminClockApi(presetId)
      setClockControl(res.clockControl)
      await refreshSiteConfig()
      showToast(`Website clock updated: ${label}`, 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update testing clock.', 'error')
    } finally {
      setClockBusy('')
    }
  }

  if (loading) return <div className="ap-card">Loading Site Controls…</div>

  const previewText = [maintenanceMessage.trim() || DEFAULT_MSG, maintenanceEta.trim() ? `Expected back: ${maintenanceEta.trim()}` : '']
    .filter(Boolean)
    .join(' · ')

  const controlledDateStr = new Date(now).toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  })
  const isOffset = clockControl?.mode === 'offset' && Number(clockControl?.offsetMs || 0) !== 0
  const offsetHours = (Number(clockControl?.offsetMs || 0) / 3_600_000).toFixed(1)

  return (
    <div className="anim-in">
      <div className="ap-page-head">
        <div>
          <h1>Site Controls</h1>
          <p>Manage maintenance mode and fast-track the website testing clock across all portals &amp; Next 20 reveal.</p>
        </div>
        <div className="ap-actions">
          <span className={`ap-pill ${isOffset ? 'gold' : 'blue'}`}>
            {isOffset ? `Fast-track (${offsetHours > 0 ? '+' : ''}${offsetHours}h)` : 'Live IST Clock'}
          </span>
          <span className={`ap-pill ${maintenanceMode ? 'gold' : 'green'}`}>
            {maintenanceMode ? 'Maintenance ON' : 'Live & Operational'}
          </span>
        </div>
      </div>

      {/* Testing Clock / Time Fast-Track Card */}
      <section className="ap-card" style={{ marginBottom: 18 }}>
        <div className="ap-card-head">
          <h2>
            <FastForward size={17} color="var(--ap-blue)" aria-hidden="true" />
            Website Time Control (Testing Clock)
          </h2>
          <span className={`ap-pill ${windowInfo.open ? 'green' : 'gold'}`}>
            {windowInfo.open ? 'Auction OPEN' : 'Auction CLOSED · Next 20 Visible'}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            padding: '14px 16px',
            borderRadius: 14,
            background: 'var(--ap-sub)',
            border: '1px solid var(--ap-line)',
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="ap-glyph blue">
              <Clock size={17} aria-hidden="true" />
            </span>
            <div>
              <strong style={{ display: 'block', fontSize: 16, fontVariantNumeric: 'tabular-nums' }}>
                {controlledDateStr} IST
              </strong>
              <span style={{ fontSize: 12, color: 'var(--ap-muted)' }}>
                {isOffset
                  ? `Testing offset active (${offsetHours > 0 ? '+' : ''}${offsetHours} hours from real time). Affects all users until reset.`
                  : 'Running on real IST server time.'}
              </span>
            </div>
          </div>
          {isOffset && (
            <button
              type="button"
              className="ap-btn ap-btn-danger ap-btn-sm"
              disabled={Boolean(clockBusy)}
              onClick={() => applyClockPreset('live', 'Real Time (Live IST)')}
            >
              <RotateCcw size={13} /> Reset to real time
            </button>
          )}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {CLOCK_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={Boolean(clockBusy)}
              className={`ap-btn ap-btn-sm ${clockControl?.preset === p.id ? 'ap-btn-primary' : ''}`}
              onClick={() => applyClockPreset(p.id, p.label)}
            >
              {clockBusy === p.id ? 'Updating…' : p.label}
            </button>
          ))}
        </div>
      </section>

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
            <strong style={{ color: 'var(--ap-ink)' }}>Testing tip:</strong>
            <span>• Click <b>Bidding Open (11:30 AM)</b> or <b>Pre-Reveal Locked (4:30 PM)</b> → <b>Next 20</b> stays locked with countdown to 5:00 PM IST.</span>
            <span>• Click <b>5:00:50 PM · Boom in 10s!</b> → jump to Homepage <b>Next 20</b> to watch the final countdown explode into <b>15s fireworks + staggered Top 20 reveal!</b></span>
            <span>• Remember to click <b>Real Time (Live IST)</b> after testing.</span>
          </div>
        </section>
      </form>
    </div>
  )
}
