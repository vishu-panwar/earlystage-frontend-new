import {
  ArrowRight,
  Download,
  ExternalLink,
  Info,
  Package,
  PackageCheck,
  RotateCcw,
  ShoppingCart,
  Truck,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { commerceApi } from '../../api/commerceApi'
import { CustomerModal } from '../../components/customer/CustomerModal'
import { CustomerProductModal } from '../../components/customer/CustomerProductModal'
import { useCart } from '../../hooks/useCart'
import { useMarketplace } from '../../hooks/useMarketplace'
import {
  downloadOrderReceipt,
  formatDateIN,
  getChipTone,
  resolveDropImage,
} from '../../utils/customerPortalHelpers'
import { formatMoney, safeURL } from '../../utils/helpers'

const ORDER_TABS = ['All', 'On the way', 'Delivered', 'Cancelled']
const TIMELINE_STEPS = [
  { key: 'Placed', label: 'Placed', Icon: Package },
  { key: 'Shipped', label: 'In transit', Icon: Truck },
  { key: 'Delivered', label: 'Delivered', Icon: PackageCheck },
]

function stepIndexFor(status) {
  if (status === 'Delivered') return 2
  if (status === 'Shipped' || status === 'In transit') return 1
  return 0
}

export function CustomerOrdersPage() {
  const { customerOrders, cartCount, cancelOrder, addToCart } = useCart()
  const { findProduct, showToast } = useMarketplace()
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [returnsMap, setReturnsMap] = useState({})
  const [returnTarget, setReturnTarget] = useState(null)
  const [returnReason, setReturnReason] = useState('')
  const [returnBusy, setReturnBusy] = useState(false)

  useEffect(() => {
    let active = true
    commerceApi
      .getMyReturns()
      .then((rows) => {
        if (!active) return
        const map = {}
        rows.forEach((r) => {
          map[r.orderId] = r
        })
        setReturnsMap(map)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [customerOrders.length])

  const filtered = customerOrders.filter((o) => {
    if (statusFilter === 'All') return true
    if (statusFilter === 'On the way') {
      return ['Placed', 'Confirmed', 'In Progress', 'Shipped'].includes(o.status)
    }
    return o.status === statusFilter
  })

  const handleBuyAgain = async (order) => {
    const first = (order.items || [])[0]
    if (first?.listingId) {
      await addToCart(
        { sourceType: first.sourceType || 'listing', listingId: first.listingId },
        first.title || order.brandName
      )
      setSelectedOrder(null)
      navigate('/customer/cart')
    } else {
      navigate('/customer/discover')
    }
  }

  return (
    <div className="anim-in">
      <div className="cp-page-head">
        <div>
          <h1>My orders</h1>
          <p>Track deliveries, view past purchases and download receipts.</p>
        </div>
        <Link to="/customer/cart" className="cp-btn">
          <ShoppingCart size={17} aria-hidden="true" />
          My cart ({cartCount})
        </Link>
      </div>

      <div className="cp-filters" role="group" aria-label="Filter orders by status">
        {ORDER_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            className={`cp-filter ${statusFilter === tab ? 'selected' : ''}`}
            aria-pressed={statusFilter === tab}
            onClick={() => setStatusFilter(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="cp-records">
        {filtered.length === 0 ? (
          <div className="cp-panel cp-wide">
            <div className="cp-empty">
              <img src="/customer/orders.webp" alt="" />
              <h3>
                {customerOrders.length > 0 ? 'No orders with this status' : 'No orders yet'}
              </h3>
              <p>
                {customerOrders.length > 0
                  ? 'Try switching status tabs to see other orders.'
                  : 'Your product and brand-service orders will appear here.'}
              </p>
              {customerOrders.length > 0 ? (
                <button type="button" className="cp-btn" onClick={() => setStatusFilter('All')}>
                  All orders
                </button>
              ) : (
                <Link to="/customer/discover" className="cp-btn primary">
                  Discover drops <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        ) : (
          filtered.map((ord) => {
            const items = ord.items || []
            const active = ['Placed', 'Confirmed', 'In Progress', 'Shipped'].includes(ord.status)
            return (
              <article key={ord.id} className="cp-panel cp-record">
                <div className="cp-record-top">
                  <span>
                    <b>#{ord.orderCode}</b> · {formatDateIN(ord.createdAt || ord.createdAtMs, true)}
                  </span>
                  <span className={`cp-chip ${getChipTone(ord.status)}`}>{ord.status}</span>
                </div>

                {items.map((it, idx) => {
                  const imgSrc = resolveDropImage(it)
                  const liveProd = it.listingId ? findProduct(it.listingId) : null
                  const rowContent = (
                    <>
                      <span className="cp-thumb" style={{ width: 64, height: 54 }}>
                        {imgSrc ? (
                          <img src={imgSrc} alt={it.title} referrerPolicy="no-referrer" />
                        ) : (
                          (ord.brandName || 'O').charAt(0).toUpperCase()
                        )}
                      </span>
                      <span className="cp-rowtext">
                        <strong>{it.title}</strong>
                        <small>
                          {ord.brandName} · {it.itemKind === 'service' ? 'Brand Service' : 'Product'} · Qty{' '}
                          {it.quantity}
                        </small>
                      </span>
                      <strong>{formatMoney(it.lineTotal)}</strong>
                    </>
                  )
                  return liveProd ? (
                    <button
                      key={idx}
                      type="button"
                      className="cp-line-row"
                      onClick={() => setSelectedProduct(liveProd)}
                    >
                      {rowContent}
                    </button>
                  ) : (
                    <div key={idx} className="cp-line-row">
                      {rowContent}
                    </div>
                  )
                })}

                <div className="cp-record-foot">
                  <span>
                    Total &nbsp;<strong>{formatMoney(ord.total)}</strong>
                  </span>
                  <div className="cp-btns">
                    {ord.status === 'Delivered' && (
                      <button type="button" className="cp-btn sm" onClick={() => handleBuyAgain(ord)}>
                        <RotateCcw size={14} aria-hidden="true" />
                        Buy again
                      </button>
                    )}
                    <button type="button" className="cp-btn sm" onClick={() => setSelectedOrder(ord)}>
                      {active ? 'Track order' : 'View details'}
                    </button>
                  </div>
                </div>
              </article>
            )
          })
        )}
      </div>

      {selectedOrder && (
        <CustomerModal
          title={`Order #${selectedOrder.orderCode}`}
          onClose={() => setSelectedOrder(null)}
        >
          <div className="cp-split" style={{ marginTop: 0 }}>
            <span>{formatDateIN(selectedOrder.createdAt || selectedOrder.createdAtMs, true)}</span>
            <span className={`cp-chip ${getChipTone(selectedOrder.status)}`}>
              {selectedOrder.status}
            </span>
          </div>

          {selectedOrder.status === 'Cancelled' ? (
            <div className="cp-notice">
              <Info size={17} aria-hidden="true" />
              <span>This order was cancelled. No payment was charged by EarlyStage.</span>
            </div>
          ) : (
            <div className="cp-timeline">
              {TIMELINE_STEPS.map((st, idx) => {
                const done = idx <= stepIndexFor(selectedOrder.status)
                const Icon = st.Icon
                return (
                  <div key={st.key} className={done ? 'done' : ''}>
                    <span className="cp-timeline-dot">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span>{st.label}</span>
                  </div>
                )
              })}
            </div>
          )}

          {(selectedOrder.items || []).map((it, idx) => {
            const imgSrc = resolveDropImage(it)
            return (
              <div key={idx} className="cp-line-row">
                <span className="cp-thumb" style={{ width: 54, height: 48 }}>
                  {imgSrc ? <img src={imgSrc} alt="" referrerPolicy="no-referrer" /> : '•'}
                </span>
                <span className="cp-rowtext">
                  <strong>{it.title}</strong>
                  <small>Qty {it.quantity}</small>
                </span>
                <strong>{formatMoney(it.lineTotal)}</strong>
              </div>
            )
          })}

          <hr className="cp-hr" />

          <div className="cp-split">
            <span>Shipping</span>
            <strong>
              {Number(selectedOrder.shippingFee) > 0 ? formatMoney(selectedOrder.shippingFee) : 'Free'}
            </strong>
          </div>
          {Number(selectedOrder.taxAmount) > 0 && (
            <div className="cp-split">
              <span>
                GST ({selectedOrder.taxRate}% {selectedOrder.taxInclusive ? 'incl.' : 'excl.'})
              </span>
              <strong>{formatMoney(selectedOrder.taxAmount)}</strong>
            </div>
          )}
          {Number(selectedOrder.discount) > 0 && (
            <div className="cp-split">
              <span style={{ color: 'var(--cp-green)' }}>
                Coupon {selectedOrder.couponCode ? `(${selectedOrder.couponCode})` : ''}
              </span>
              <strong style={{ color: 'var(--cp-green)' }}>−{formatMoney(selectedOrder.discount)}</strong>
            </div>
          )}
          <div className="cp-split">
            <span>Total</span>
            <strong>{formatMoney(selectedOrder.total)}</strong>
          </div>
          <div className="cp-split">
            <span>Payment</span>
            <strong>{selectedOrder.paymentMode || 'Direct Brand Order'}</strong>
          </div>

          {selectedOrder.shipping?.fullName && (
            <p style={{ fontSize: 13.5, marginTop: 10 }}>
              Deliver to: <b>{selectedOrder.shipping.fullName}</b>
              {selectedOrder.shipping.address ? `, ${selectedOrder.shipping.address}` : ''}
              {selectedOrder.shipping.city ? `, ${selectedOrder.shipping.city}` : ''}
              {selectedOrder.shipping.pincode ? ` ${selectedOrder.shipping.pincode}` : ''}
            </p>
          )}

          {selectedOrder.shippingInfo?.trackingNumber && (
            <div className="cp-notice">
              <Truck size={17} aria-hidden="true" />
              <span>
                Tracking #: <strong>{selectedOrder.shippingInfo.trackingNumber}</strong>
                {safeURL(selectedOrder.shippingInfo.trackingBaseUrl) && (
                  <>
                    {' '}
                    ·{' '}
                    <a
                      href={safeURL(selectedOrder.shippingInfo.trackingBaseUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cp-text-btn"
                      style={{ fontSize: 13 }}
                    >
                      Track parcel <ExternalLink size={12} />
                    </a>
                  </>
                )}
              </span>
            </div>
          )}

          {safeURL(selectedOrder.paymentInfo?.paymentLink) && selectedOrder.status !== 'Cancelled' && (
            <a
              href={safeURL(selectedOrder.paymentInfo.paymentLink)}
              target="_blank"
              rel="noopener noreferrer"
              className="cp-btn full"
            >
              Pay {selectedOrder.brandName} ({selectedOrder.paymentInfo.provider})
              <ExternalLink size={15} />
            </a>
          )}

          {selectedOrder.status === 'Delivered' && returnsMap[selectedOrder.id] && (
            <div className="cp-notice" style={{ marginTop: 10 }}>
              <Info size={17} aria-hidden="true" />
              <span>
                Return <b>{returnsMap[selectedOrder.id].returnCode}</b>: <b>{returnsMap[selectedOrder.id].status}</b>
                {returnsMap[selectedOrder.id].decisionNote ? ` · ${returnsMap[selectedOrder.id].decisionNote}` : ''}
              </span>
            </div>
          )}

          <div className="cp-btns cp-form-actions">
            {selectedOrder.status === 'Placed' ? (
              <button
                type="button"
                className="cp-btn"
                onClick={() => {
                  const target = selectedOrder
                  setSelectedOrder(null)
                  setCancelTarget(target)
                }}
              >
                Cancel order
              </button>
            ) : (
              <>
                {selectedOrder.status === 'Delivered' && !returnsMap[selectedOrder.id] && (
                  <button
                    type="button"
                    className="cp-btn"
                    onClick={() => {
                      const target = selectedOrder
                      setSelectedOrder(null)
                      setReturnReason('')
                      setReturnTarget(target)
                    }}
                  >
                    Request return
                  </button>
                )}
                <button type="button" className="cp-btn" onClick={() => handleBuyAgain(selectedOrder)}>
                  <RotateCcw size={15} aria-hidden="true" />
                  Buy again
                </button>
              </>
            )}
            {selectedOrder.status !== 'Cancelled' && (
              <button
                type="button"
                className="cp-btn primary"
                onClick={() => downloadOrderReceipt(selectedOrder)}
              >
                <Download size={15} aria-hidden="true" />
                Receipt
              </button>
            )}
          </div>
        </CustomerModal>
      )}

      {cancelTarget && (
        <CustomerModal title="Cancel this order?" onClose={() => setCancelTarget(null)}>
          <p style={{ fontSize: 14.5 }}>
            Order <b>#{cancelTarget.orderCode}</b> will move to your cancelled orders.
          </p>
          <div className="cp-btns cp-form-actions">
            <button type="button" className="cp-btn" onClick={() => setCancelTarget(null)}>
              Keep order
            </button>
            <button
              type="button"
              className="cp-btn danger"
              onClick={async () => {
                await cancelOrder(cancelTarget.id)
                setCancelTarget(null)
              }}
            >
              Cancel order
            </button>
          </div>
        </CustomerModal>
      )}

      {returnTarget && (
        <CustomerModal title={`Request return · #${returnTarget.orderCode}`} onClose={() => setReturnTarget(null)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              setReturnBusy(true)
              try {
                const created = await commerceApi.requestReturn(returnTarget.id, returnReason.trim())
                setReturnsMap((prev) => ({ ...prev, [returnTarget.id]: created }))
                setReturnTarget(null)
                showToast(`Return request ${created.returnCode} submitted.`, 'success')
              } catch (err) {
                showToast(err.response?.data?.error || 'Could not submit return request.', 'error')
              } finally {
                setReturnBusy(false)
              }
            }}
          >
            <p style={{ fontSize: 13.5, marginBottom: 10 }}>
              Describe the issue with your order from <b>{returnTarget.brandName}</b>. EarlyStage Support reviews every claim.
            </p>
            <textarea
              rows={3}
              required
              minLength={5}
              maxLength={500}
              placeholder="e.g. Packaging arrived damaged / wrong item received…"
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #dce0e7', fontSize: 13.5 }}
            />
            <div className="cp-btns cp-form-actions">
              <button type="button" className="cp-btn" onClick={() => setReturnTarget(null)}>
                Cancel
              </button>
              <button type="submit" className="cp-btn primary" disabled={returnBusy}>
                {returnBusy ? 'Submitting…' : 'Submit return request'}
              </button>
            </div>
          </form>
        </CustomerModal>
      )}

      {selectedProduct && (
        <CustomerProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  )
}
