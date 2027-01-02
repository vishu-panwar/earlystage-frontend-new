import {
  BadgeCheck,
  Download,
  Pencil,
  Plus,
  Tag,
  TicketPercent,
  Trash2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  createAdminCouponApi,
  deleteAdminCouponApi,
  downloadCsvFile,
  fetchAdminCouponsApi,
  updateAdminCouponApi,
} from '../../api/adminProApi'
import { useMarketplace } from '../../hooks/useMarketplace'
import { formatMoney } from '../../utils/helpers'

const STATUS_TABS = ['All', 'Active', 'Scheduled', 'Paused', 'Expired']

function emptyCoupon() {
  const today = new Date().toISOString().slice(0, 10)
  const nextMonth = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10)
  return {
    id: null,
    code: '',
    percent: 10,
    cap: 300,
    minSpend: 500,
    maxUses: 100,
    startsAt: today,
    endsAt: nextMonth,
    active: true,
    notes: '',
  }
}

export function AdminCouponsPage() {
  const { showToast } = useMarketplace()
  const [searchParams, setSearchParams] = useSearchParams()
  const [status, setStatus] = useState('All')
  const [q, setQ] = useState('')
  const [data, setData] = useState({ coupons: [], summary: { active: 0, scheduled: 0, paused: 0, expired: 0, redemptions: 0 } })
  const [editing, setEditing] = useState(() => (searchParams.get('new') === '1' ? emptyCoupon() : null))
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    fetchAdminCouponsApi({ status, q: q.trim() || undefined })
      .then((res) => setData(res))
      .catch(() => showToast('Could not load coupons.', 'error'))
  }, [status, q, showToast])

  useEffect(() => {
    const t = window.setTimeout(load, 150)
    return () => window.clearTimeout(t)
  }, [load])

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        code: editing.code.trim().toUpperCase(),
        percent: Number(editing.percent),
        cap: Number(editing.cap),
        minSpend: Number(editing.minSpend),
        maxUses: Number(editing.maxUses),
        startsAt: editing.startsAt,
        endsAt: editing.endsAt,
        active: Boolean(editing.active),
        notes: editing.notes || '',
      }
      if (editing.id) {
        await updateAdminCouponApi(editing.id, payload)
        showToast(`Updated coupon ${payload.code}.`, 'success')
      } else {
        await createAdminCouponApi(payload)
        showToast(`Created coupon ${payload.code}.`, 'success')
      }
      setEditing(null)
      load()
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not save coupon.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleToggle = async (c) => {
    try {
      await updateAdminCouponApi(c.id, { active: !c.active })
      showToast(`${c.code} ${c.active ? 'paused' : 'activated'}.`, 'info')
      load()
    } catch {
      showToast('Could not update coupon status.', 'error')
    }
  }

  const handleDelete = async (c) => {
    try {
      await deleteAdminCouponApi(c.id)
      showToast(`Deleted coupon ${c.code}.`, 'info')
      load()
    } catch {
      showToast('Could not delete coupon.', 'error')
    }
  }

  const exportCsv = () => {
    downloadCsvFile(
      'earlystage-coupons.csv',
      ['Code', 'Percent', 'Cap (INR)', 'Min Spend (INR)', 'Uses', 'Max Uses', 'Status'],
      data.coupons.map((c) => [c.code, c.percent, c.cap, c.minSpend, c.uses, c.maxUses, c.status])
    )
  }

  return (
    <div className="anim-in">
      <div className="ap-page-head">
        <div>
          <h1>Coupons &amp; Offers</h1>
          <p>Create promo codes with percentage caps, minimum spends, expiry dates, and redemption limits.</p>
        </div>
        <div className="ap-actions">
          <button type="button" className="ap-btn" onClick={exportCsv} disabled={!data.coupons.length}>
            <Download size={15} /> Export CSV
          </button>
          <button type="button" className="ap-btn ap-btn-primary" onClick={() => setEditing(emptyCoupon())}>
            <Plus size={15} /> New coupon
          </button>
        </div>
      </div>

      <section className="ap-metrics-grid">
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph blue"><TicketPercent size={16} /></span>Active coupons</span>
          <strong className="ap-metric-val">{data.summary.active}</strong>
        </div>
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph green"><BadgeCheck size={16} /></span>Total redemptions</span>
          <strong className="ap-metric-val">{data.summary.redemptions}</strong>
        </div>
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph gold"><Tag size={16} /></span>Scheduled</span>
          <strong className="ap-metric-val">{data.summary.scheduled}</strong>
        </div>
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph red"><Tag size={16} /></span>Paused / expired</span>
          <strong className="ap-metric-val">{data.summary.paused + data.summary.expired}</strong>
        </div>
      </section>

      <section className="ap-card">
        <div className="ap-card-head">
          <div className="ap-tabs" style={{ marginBottom: 0 }}>
            {STATUS_TABS.map((s) => (
              <button
                key={s}
                type="button"
                className={`ap-tab ${status === s ? 'active' : ''}`}
                onClick={() => setStatus(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="ap-field" style={{ minWidth: 210 }}>
            <input type="search" placeholder="Search coupon code…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>

        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Offer</th>
                <th>Minimum</th>
                <th>Redemptions</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.coupons.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.code}</strong>
                    <div style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>
                      Until {new Date(c.endsAt).toLocaleDateString('en-IN')}
                    </div>
                  </td>
                  <td>{c.percent}% up to {formatMoney(c.cap)}</td>
                  <td>{formatMoney(c.minSpend)}</td>
                  <td>{c.uses} / {c.maxUses}</td>
                  <td>
                    <span className={`ap-pill ${c.status === 'Active' ? 'green' : c.status === 'Scheduled' ? 'blue' : c.status === 'Paused' ? 'gold' : 'red'}`}>
                      {c.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="ap-btn ap-btn-sm" onClick={() => handleToggle(c)}>
                        {c.active ? 'Pause' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        className="ap-btn ap-btn-sm"
                        onClick={() =>
                          setEditing({
                            ...c,
                            startsAt: new Date(c.startsAt).toISOString().slice(0, 10),
                            endsAt: new Date(c.endsAt).toISOString().slice(0, 10),
                          })
                        }
                        aria-label="Edit coupon"
                      >
                        <Pencil size={13} />
                      </button>
                      <button type="button" className="ap-btn ap-btn-sm ap-btn-danger" onClick={() => handleDelete(c)} aria-label="Delete coupon">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!data.coupons.length && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--ap-muted)', padding: 28 }}>
                    No coupons created yet. Click “New coupon” to add your first promo code.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {editing && (
        <div className="ap-modal-backdrop" onClick={() => setEditing(null)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Coupon editor">
            <div className="ap-modal-head">
              <h2>{editing.id ? `Edit ${editing.code}` : 'New checkout coupon'}</h2>
              <button type="button" className="ap-icon-btn" onClick={() => setEditing(null)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <form className="ap-form" onSubmit={handleSave}>
              <div className="ap-field">
                <label>Coupon code</label>
                <input
                  value={editing.code}
                  disabled={Boolean(editing.id)}
                  maxLength={24}
                  pattern="[A-Za-z0-9_-]{3,24}"
                  placeholder="WELCOME10"
                  required
                  onChange={(e) => setEditing((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))}
                />
              </div>
              <div className="ap-dual">
                <div className="ap-field">
                  <label>Discount (%)</label>
                  <input type="number" min={1} max={100} required value={editing.percent} onChange={(e) => setEditing((p) => ({ ...p, percent: e.target.value }))} />
                </div>
                <div className="ap-field">
                  <label>Maximum savings (₹)</label>
                  <input type="number" min={1} required value={editing.cap} onChange={(e) => setEditing((p) => ({ ...p, cap: e.target.value }))} />
                </div>
              </div>
              <div className="ap-dual">
                <div className="ap-field">
                  <label>Minimum spend (₹)</label>
                  <input type="number" min={0} required value={editing.minSpend} onChange={(e) => setEditing((p) => ({ ...p, minSpend: e.target.value }))} />
                </div>
                <div className="ap-field">
                  <label>Redemption limit</label>
                  <input type="number" min={1} required value={editing.maxUses} onChange={(e) => setEditing((p) => ({ ...p, maxUses: e.target.value }))} />
                </div>
              </div>
              <div className="ap-dual">
                <div className="ap-field">
                  <label>Starts</label>
                  <input type="date" required value={editing.startsAt} onChange={(e) => setEditing((p) => ({ ...p, startsAt: e.target.value }))} />
                </div>
                <div className="ap-field">
                  <label>Ends</label>
                  <input type="date" required value={editing.endsAt} onChange={(e) => setEditing((p) => ({ ...p, endsAt: e.target.value }))} />
                </div>
              </div>
              <div className="ap-field">
                <label>Internal note</label>
                <input maxLength={200} value={editing.notes || ''} onChange={(e) => setEditing((p) => ({ ...p, notes: e.target.value }))} />
              </div>
              <label className="ap-toggle-row">
                <strong>Enabled</strong>
                <span className="ap-switch">
                  <input type="checkbox" checked={Boolean(editing.active)} onChange={(e) => setEditing((p) => ({ ...p, active: e.target.checked }))} />
                  <i />
                </span>
              </label>
              <div className="ap-actions" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="ap-btn" onClick={() => setEditing(null)}>Cancel</button>
                <button type="submit" className="ap-btn ap-btn-primary" disabled={saving}>Save coupon</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
