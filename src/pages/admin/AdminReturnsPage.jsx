import { Check, Clock, HandCoins, Plus, RotateCcw, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  createAdminReturnApi,
  fetchAdminReturnsApi,
  updateAdminReturnApi,
} from '../../api/adminProApi'
import { useMarketplace } from '../../hooks/useMarketplace'
import { formatMoney } from '../../utils/helpers'

const TABS = ['All', 'Requested', 'Approved', 'Refunded', 'Declined']

export function AdminReturnsPage() {
  const { showToast } = useMarketplace()
  const [searchParams, setSearchParams] = useSearchParams()
  const [status, setStatus] = useState('All')
  const [data, setData] = useState({ returns: [], orders: [], summary: { total: 0, requested: 0, approved: 0, refundedAmount: 0 } })
  const [creating, setCreating] = useState(() =>
    searchParams.get('new') === '1' ? { orderId: '', amount: 0, reason: '' } : null
  )
  const [deciding, setDeciding] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    fetchAdminReturnsApi({ status })
      .then((res) => setData(res))
      .catch(() => showToast('Could not load return requests.', 'error'))
  }, [status, showToast])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const handleCreate = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await createAdminReturnApi({
        orderId: creating.orderId,
        amount: Number(creating.amount),
        reason: creating.reason.trim(),
      })
      showToast('Return request created.', 'success')
      setCreating(null)
      load()
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not create return.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleDecision = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await updateAdminReturnApi(deciding.id, {
        status: deciding.nextStatus,
        amount: Number(deciding.amount),
        note: deciding.note.trim(),
        restock: Boolean(deciding.restock),
      })
      showToast(`Return ${deciding.returnCode} updated to ${deciding.nextStatus}.`, 'success')
      setDeciding(null)
      load()
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update return.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="anim-in">
      <div className="ap-page-head">
        <div>
          <h1>Returns &amp; Refunds</h1>
          <p>Review return claims, issue simulated refund entries, and optionally restock returned units into inventory.</p>
        </div>
        <button
          type="button"
          className="ap-btn ap-btn-primary"
          disabled={!data.orders.length}
          onClick={() => {
            const first = data.orders[0]
            setCreating({ orderId: first?.id || '', amount: first?.total || 0, reason: '' })
          }}
        >
          <Plus size={15} /> Create return
        </button>
      </div>

      <section className="ap-metrics-grid">
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph blue"><RotateCcw size={16} /></span>Total requests</span>
          <strong className="ap-metric-val">{data.summary.total}</strong>
        </div>
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph gold"><Clock size={16} /></span>Awaiting review</span>
          <strong className="ap-metric-val">{data.summary.requested}</strong>
        </div>
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph green"><Check size={16} /></span>Approved</span>
          <strong className="ap-metric-val">{data.summary.approved}</strong>
        </div>
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph violet"><HandCoins size={16} /></span>Refunded</span>
          <strong className="ap-metric-val">{formatMoney(data.summary.refundedAmount)}</strong>
        </div>
      </section>

      <section className="ap-card">
        <div className="ap-tabs">
          {TABS.map((t) => (
            <button key={t} type="button" className={`ap-tab ${status === t ? 'active' : ''}`} onClick={() => setStatus(t)}>
              {t}
            </button>
          ))}
        </div>

        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th>Return</th>
                <th>Order</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.returns.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong>{r.returnCode}</strong>
                    <div style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>{r.brandName}</div>
                  </td>
                  <td>#{r.orderCode}</td>
                  <td>{r.customerName}</td>
                  <td><strong>{formatMoney(r.amount)}</strong></td>
                  <td>
                    <span className={`ap-pill ${r.status === 'Refunded' ? 'green' : r.status === 'Approved' ? 'blue' : r.status === 'Declined' ? 'red' : 'gold'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td>
                    {['Refunded', 'Declined'].includes(r.status) ? (
                      <span style={{ fontSize: 12, color: 'var(--ap-muted)' }}>
                        {r.restocked ? 'Restocked' : 'Finalized'}
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="ap-btn ap-btn-sm ap-btn-primary"
                        onClick={() =>
                          setDeciding({
                            ...r,
                            nextStatus: r.status === 'Approved' ? 'Refunded' : 'Approved',
                            note: '',
                            restock: false,
                          })
                        }
                      >
                        Review
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {!data.returns.length && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--ap-muted)', padding: 28 }}>
                    No return requests yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {creating && (
        <div className="ap-modal-backdrop" onClick={() => setCreating(null)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Create return">
            <div className="ap-modal-head">
              <h2>Create return request</h2>
              <button type="button" className="ap-icon-btn" onClick={() => setCreating(null)} aria-label="Close"><X size={16} /></button>
            </div>
            <form className="ap-form" onSubmit={handleCreate}>
              <div className="ap-field">
                <label>Order</label>
                <select
                  required
                  value={creating.orderId}
                  onChange={(e) => {
                    const ord = data.orders.find((o) => o.id === e.target.value)
                    setCreating((p) => ({ ...p, orderId: e.target.value, amount: ord?.total || 0 }))
                  }}
                >
                  <option value="">Select an order…</option>
                  {data.orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      #{o.orderCode} · {o.brandName} · {o.customerName} ({formatMoney(o.total)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="ap-field">
                <label>Refund amount (₹)</label>
                <input type="number" min={1} required value={creating.amount} onChange={(e) => setCreating((p) => ({ ...p, amount: e.target.value }))} />
              </div>
              <div className="ap-field">
                <label>Reason</label>
                <textarea rows={3} minLength={5} required value={creating.reason} onChange={(e) => setCreating((p) => ({ ...p, reason: e.target.value }))} />
              </div>
              <div className="ap-actions" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="ap-btn" onClick={() => setCreating(null)}>Cancel</button>
                <button type="submit" className="ap-btn ap-btn-primary" disabled={busy}>Create return</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deciding && (
        <div className="ap-modal-backdrop" onClick={() => setDeciding(null)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Review return">
            <div className="ap-modal-head">
              <h2>Review {deciding.returnCode}</h2>
              <button type="button" className="ap-icon-btn" onClick={() => setDeciding(null)} aria-label="Close"><X size={16} /></button>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-muted)' }}>
              Order #{deciding.orderCode} · {deciding.customerName} · Reason: “{deciding.reason}”
            </p>
            <form className="ap-form" onSubmit={handleDecision}>
              <div className="ap-dual">
                <div className="ap-field">
                  <label>Decision</label>
                  <select value={deciding.nextStatus} onChange={(e) => setDeciding((p) => ({ ...p, nextStatus: e.target.value }))}>
                    {deciding.status === 'Requested' && <option value="Approved">Approved</option>}
                    <option value="Refunded">Refunded (record entry)</option>
                    <option value="Declined">Declined</option>
                  </select>
                </div>
                <div className="ap-field">
                  <label>Refund amount (₹)</label>
                  <input type="number" min={1} max={deciding.orderTotal || 9999999} required value={deciding.amount} onChange={(e) => setDeciding((p) => ({ ...p, amount: e.target.value }))} />
                </div>
              </div>
              {deciding.nextStatus === 'Refunded' && deciding.listingId && (
                <label className="ap-toggle-row">
                  <span>
                    <strong>Restock {deciding.quantity || 1} unit(s) into inventory</strong>
                    <small>Adds returned quantity back to the product listing</small>
                  </span>
                  <span className="ap-switch">
                    <input type="checkbox" checked={Boolean(deciding.restock)} onChange={(e) => setDeciding((p) => ({ ...p, restock: e.target.checked }))} />
                    <i />
                  </span>
                </label>
              )}
              <div className="ap-field">
                <label>Decision note (audit logged)</label>
                <textarea rows={3} minLength={5} required value={deciding.note} onChange={(e) => setDeciding((p) => ({ ...p, note: e.target.value }))} />
              </div>
              <div className="ap-actions" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="ap-btn" onClick={() => setDeciding(null)}>Cancel</button>
                <button type="submit" className="ap-btn ap-btn-primary" disabled={busy}>Record decision</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
