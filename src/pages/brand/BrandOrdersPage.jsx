import { ArrowRight, PackageCheck, RefreshCw, Search, Truck, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BrandModal } from '../../components/brand/BrandModal'
import { EmptyState } from '../../components/common/EmptyState'
import { useCart } from '../../hooks/useCart'
import { formatDateIN, resolveDropImage } from '../../utils/customerPortalHelpers'
import { formatMoney } from '../../utils/helpers'

const FILTERS = ['All', 'Placed', 'Confirmed', 'In Progress', 'Shipped', 'Delivered', 'Cancelled']
const STATUS_OPTIONS = ['Placed', 'Confirmed', 'In Progress', 'Shipped', 'Delivered', 'Cancelled']

const STATUS_BADGE = {
  Placed: 'badge-amber',
  Confirmed: '',
  'In Progress': '',
  Shipped: '',
  Delivered: 'badge-green',
  Cancelled: 'badge-red',
}

function bpChipTone(status) {
  if (['Placed', 'Confirmed', 'Shipped'].includes(status)) return 'blue'
  if (status === 'In Progress') return 'gold'
  if (status === 'Cancelled') return 'gray'
  return ''
}

export function BrandOrdersPage({ adminView = false }) {
  const { brandOrders, updateOrderStatus, refreshCommerce } = useCart()
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [trackingDrafts, setTrackingDrafts] = useState({})
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [modalStatus, setModalStatus] = useState('')
  const [modalTracking, setModalTracking] = useState('')

  const filtered = brandOrders.filter((o) => {
    if (filter !== 'All' && o.status !== filter) return false
    const q = query.trim().toLowerCase()
    if (!q) return true
    return `${o.orderCode} ${o.brandName} ${o.customerName} ${o.shipping?.fullName || ''} ${o.shipping?.city || ''}`
      .toLowerCase()
      .includes(q)
  })

  const placedCount = brandOrders.filter((o) => o.status === 'Placed').length
  const activeCount = brandOrders.filter((o) =>
    ['Confirmed', 'In Progress', 'Shipped'].includes(o.status)
  ).length
  const deliveredCount = brandOrders.filter((o) => o.status === 'Delivered').length
  const revenue = brandOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((s, o) => s + Number(o.total || 0), 0)

  const handleStatusChange = async (orderId, nextStatus, trackingNumber = undefined) => {
    setUpdatingId(orderId)
    const updated = await updateOrderStatus(orderId, nextStatus, '', trackingNumber)
    setUpdatingId(null)
    if (updated && selectedOrder?.id === orderId) {
      setSelectedOrder(updated)
    }
  }

  // Keep Admin Portal table view clean & dense
  if (adminView) {
    return (
      <div className="anim-in">
        <div className="dash-header">
          <div>
            <h1>All Marketplace Orders</h1>
            <p>Monitor every customer order placed across EarlyStage brands.</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="search-box" style={{ width: 240 }}>
              <Search size={15} className="search-box-icon" aria-hidden="true" />
              <input
                type="search"
                placeholder="Order #, brand, customer…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button type="button" className="search-clear-btn" aria-label="Clear search" onClick={() => setQuery('')}>
                  <X size={13} />
                </button>
              )}
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={refreshCommerce}>
              <RefreshCw size={14} aria-hidden="true" />
              Refresh
            </button>
          </div>
        </div>

        <section className="stats-grid" aria-label="Order KPIs">
          <div className="stat-card"><span>New orders</span><strong>{placedCount}</strong></div>
          <div className="stat-card"><span>In progress / shipped</span><strong>{activeCount}</strong></div>
          <div className="stat-card"><span>Delivered</span><strong>{deliveredCount}</strong></div>
          <div className="stat-card"><span>Total order value</span><strong className="mono-num">{formatMoney(revenue)}</strong></div>
        </section>

        <div className="portal-filter-bar">
          {FILTERS.map((s) => (
            <button key={s} type="button" className="topic-chip" aria-pressed={filter === s} onClick={() => setFilter(s)}>
              {s}
            </button>
          ))}
        </div>

        <section className="dash-card">
          {filtered.length === 0 ? (
            <EmptyState icon={PackageCheck} title={filter === 'All' ? 'No orders received yet' : `No ${filter} orders`} description="Customer orders placed across brands appear here." />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="dash-table">
                <thead>
                  <tr><th>Order</th><th>Brand &amp; Items</th><th>Customer</th><th>Total</th><th>Status</th><th>Update</th></tr>
                </thead>
                <tbody>
                  {filtered.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong className="mono-num">#{order.orderCode}</strong>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                          {new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                        </div>
                      </td>
                      <td>
                        <strong>{order.brandName}</strong>
                        <div style={{ fontSize: 12.5, color: 'var(--gray)', marginTop: 2 }}>
                          {(order.items || []).map((it) => `${it.title} ×${it.quantity}`).join(', ')}
                        </div>
                      </td>
                      <td>
                        <strong>{order.shipping?.fullName || order.customerName}</strong>
                        <div style={{ fontSize: 12.5, color: 'var(--gray)' }}>{order.shipping?.city}</div>
                      </td>
                      <td className="mono-num"><strong>{formatMoney(order.total)}</strong></td>
                      <td><span className={`badge ${STATUS_BADGE[order.status] || 'badge-neutral'}`}>{order.status}</span></td>
                      <td>
                        <div style={{ display: 'grid', gap: 6, minWidth: 165 }}>
                          <select value={order.status} disabled={updatingId === order.id} onChange={(e) => handleStatusChange(order.id, e.target.value)} style={{ padding: '6px 10px', fontSize: 13, borderRadius: 8 }}>
                            {STATUS_OPTIONS.map((st) => <option key={st} value={st}>{st}</option>)}
                          </select>
                          <div style={{ display: 'flex', gap: 5 }}>
                            <input
                              placeholder="AWB / Speed Post #"
                              value={trackingDrafts[order.id] ?? order.shippingInfo?.trackingNumber ?? ''}
                              onChange={(e) => setTrackingDrafts((p) => ({ ...p, [order.id]: e.target.value }))}
                              style={{ padding: '5px 8px', fontSize: 12, borderRadius: 6, width: '100%' }}
                            />
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              style={{ padding: '4px 8px', fontSize: 11.5 }}
                              disabled={updatingId === order.id}
                              onClick={() => handleStatusChange(order.id, order.status === 'Placed' ? 'Shipped' : order.status, trackingDrafts[order.id] ?? order.shippingInfo?.trackingNumber ?? '')}
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    )
  }

  // Redesigned Brand Portal Orders UI
  return (
    <div className="anim-in">
      <div className="bp-page-head">
        <div>
          <h1>Orders</h1>
          <p>Manage incoming product and brand-service orders.</p>
        </div>
        <button type="button" className="bp-btn" onClick={refreshCommerce}>
          <RefreshCw size={16} aria-hidden="true" />
          Refresh
        </button>
      </div>

      <div className="bp-billing-stats">
        <div className="bp-panel"><p>New orders</p><h2>{placedCount}</h2></div>
        <div className="bp-panel"><p>In progress / shipped</p><h2>{activeCount}</h2></div>
        <div className="bp-panel"><p>Delivered</p><h2>{deliveredCount}</h2></div>
        <div className="bp-panel"><p>Order value</p><h2>{formatMoney(revenue)}</h2></div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div className="bp-filters" role="group" aria-label="Filter orders">
          {FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              className={`bp-filter ${filter === s ? 'selected' : ''}`}
              aria-pressed={filter === s}
              onClick={() => setFilter(s)}
            >
              {s}
            </button>
          ))}
        </div>
        <label className="bp-inline-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search order or customer"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      <div className="bp-records">
        {filtered.length === 0 ? (
          <div className="bp-panel bp-wide">
            <div className="bp-empty">
              <img src="/brand/orders.webp" alt="" />
              <h3>{filter === 'All' ? 'No orders yet' : `No ${filter} orders`}</h3>
              <p>Customer orders for your products and services appear here automatically.</p>
              <Link to="/" className="bp-btn">Storefront preview</Link>
            </div>
          </div>
        ) : (
          filtered.map((ord) => {
            const firstItem = (ord.items || [])[0]
            const imgSrc = resolveDropImage(firstItem)
            return (
              <article key={ord.id} className="bp-panel">
                <div className="bp-record-top">
                  <span>
                    <b>#{ord.orderCode}</b> · {formatDateIN(ord.createdAt || ord.createdAtMs, true)}
                  </span>
                  <span className={`bp-chip ${bpChipTone(ord.status)}`}>{ord.status}</span>
                </div>

                <div className="bp-line-row" style={{ paddingTop: 4, paddingBottom: 4 }}>
                  <span className="bp-thumb" style={{ width: 60, height: 54 }}>
                    {imgSrc ? <img src={imgSrc} alt="" referrerPolicy="no-referrer" /> : (ord.brandName || 'O').charAt(0)}
                  </span>
                  <span className="bp-rowtext">
                    <strong>{firstItem?.title || ord.brandName}</strong>
                    <small>
                      {ord.shipping?.fullName || ord.customerName} · {ord.shipping?.city || 'India'} ·{' '}
                      {(ord.items || []).reduce((s, i) => s + Number(i.quantity || 1), 0)} qty
                    </small>
                  </span>
                  <strong style={{ fontSize: 16 }}>{formatMoney(ord.total || 0)}</strong>
                </div>

                <div className="bp-record-foot">
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--bp-muted)' }}>{ord.brandName}</span>
                  <button
                    type="button"
                    className="bp-btn sm"
                    onClick={() => {
                      setSelectedOrder(ord)
                      setModalStatus(ord.status)
                      setModalTracking(ord.shippingInfo?.trackingNumber || '')
                    }}
                  >
                    Manage <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </article>
            )
          })
        )}
      </div>

      {selectedOrder && (
        <BrandModal
          title={`Order #${selectedOrder.orderCode}`}
          onClose={() => setSelectedOrder(null)}
        >
          <div className="bp-split" style={{ marginTop: 0 }}>
            <span>{selectedOrder.brandName}</span>
            <span className={`bp-chip ${bpChipTone(selectedOrder.status)}`}>{selectedOrder.status}</span>
          </div>
          <div className="bp-split"><span>Customer</span><strong>{selectedOrder.shipping?.fullName || selectedOrder.customerName}</strong></div>
          <div className="bp-split"><span>Delivery city</span><strong>{selectedOrder.shipping?.city || '—'}</strong></div>
          {selectedOrder.shipping?.phone && (
            <div className="bp-split"><span>Phone</span><strong>{selectedOrder.shipping.phone}</strong></div>
          )}
          <div className="bp-split"><span>Order total</span><strong>{formatMoney(selectedOrder.total || 0)}</strong></div>
          {selectedOrder.shipping?.note && (
            <p className="bp-quote">Note: {selectedOrder.shipping.note}</p>
          )}

          <div className="bp-notice">
            <Truck size={17} aria-hidden="true" />
            <span>Update status and enter India Post / courier AWB tracking ID. Changes save live to MongoDB.</span>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault()
              await handleStatusChange(selectedOrder.id, modalStatus, modalTracking.trim())
              setSelectedOrder(null)
            }}
          >
            <label className="bp-field">
              Order status
              <select value={modalStatus} onChange={(e) => setModalStatus(e.target.value)}>
                {STATUS_OPTIONS.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </label>
            <label className="bp-field">
              Tracking reference (optional)
              <input
                placeholder="e.g. EU123456789IN"
                value={modalTracking}
                onChange={(e) => setModalTracking(e.target.value)}
              />
            </label>
            <div className="bp-btns bp-form-actions">
              <button type="button" className="bp-btn" onClick={() => setSelectedOrder(null)}>Cancel</button>
              <button type="submit" className="bp-btn primary" disabled={updatingId === selectedOrder.id}>
                {updatingId === selectedOrder.id ? 'Saving…' : 'Save update'}
              </button>
            </div>
          </form>
        </BrandModal>
      )}
    </div>
  )
}
