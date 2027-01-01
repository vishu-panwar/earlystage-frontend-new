import { ArrowRight, Info, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CustomerModal } from '../../components/customer/CustomerModal'
import { useMarketplace } from '../../hooks/useMarketplace'
import { LEAD_STAGES } from '../../utils/constants'
import { formatDateIN, getChipTone, resolveDropImage } from '../../utils/customerPortalHelpers'

export function CustomerRequestsPage() {
  const { interests, activeDrops, findProduct, submitInterest } = useMarketplace()
  const realDrops = activeDrops.filter((p) => !p.demo)
  const [stageFilter, setStageFilter] = useState('All')
  const [selectedReq, setSelectedReq] = useState(null)
  const [newOpen, setNewOpen] = useState(false)
  const [brandId, setBrandId] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const rows = interests.filter((i) =>
    stageFilter === 'All' ? true : (i.status || 'New') === stageFilter
  )

  const handleNewRequest = async (e) => {
    e.preventDefault()
    const targetId = brandId || realDrops[0]?.id
    if (!targetId || message.trim().length < 3) return
    setSubmitting(true)
    const ok = await submitInterest(targetId, message.trim())
    setSubmitting(false)
    if (ok) {
      setMessage('')
      setBrandId('')
      setNewOpen(false)
    }
  }

  return (
    <div className="anim-in">
      <div className="cp-page-head">
        <div>
          <h1>My requests</h1>
          <p>Track questions and replies from emerging Indian founders.</p>
        </div>
        <button
          type="button"
          className="cp-btn primary"
          disabled={realDrops.length === 0}
          onClick={() => {
            setBrandId(realDrops[0]?.id || '')
            setMessage('')
            setNewOpen(true)
          }}
        >
          <Plus size={17} aria-hidden="true" />
          New request
        </button>
      </div>

      <div className="cp-filters" role="group" aria-label="Filter inquiries by status">
        {['All', ...LEAD_STAGES].map((st) => (
          <button
            key={st}
            type="button"
            className={`cp-filter ${stageFilter === st ? 'selected' : ''}`}
            aria-pressed={stageFilter === st}
            onClick={() => setStageFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="cp-records">
        {rows.length === 0 ? (
          <div className="cp-panel cp-wide">
            <div className="cp-empty">
              <img src="/customer/requests.webp" alt="" />
              <h3>No requests here yet</h3>
              <p>Open a drop and choose “I’m interested” to ask the founder a question.</p>
              <Link to="/customer/discover" className="cp-btn primary">
                Discover drops <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : (
          rows.map((req) => {
            const product = findProduct(req.listingId)
            const imgSrc = resolveDropImage(product)
            const status = req.status || 'New'
            return (
              <article key={req.id} className="cp-panel cp-record">
                <div className="cp-record-top">
                  <span>
                    <b>#{String(req.id).slice(-6).toUpperCase()}</b>
                    {req.createdAt ? ` · ${formatDateIN(req.createdAt, true)}` : ''}
                  </span>
                  <span className={`cp-chip ${getChipTone(status)}`}>{status}</span>
                </div>

                <div className="cp-line-row">
                  <span className="cp-thumb" style={{ width: 64, height: 54 }}>
                    {imgSrc ? (
                      <img src={imgSrc} alt={product?.brand || ''} referrerPolicy="no-referrer" />
                    ) : (
                      (product?.brand || 'B').charAt(0).toUpperCase()
                    )}
                  </span>
                  <span className="cp-rowtext">
                    <strong>{product?.brand || 'Brand listing'}</strong>
                    <small>{product?.title || 'EarlyStage drop'}</small>
                  </span>
                </div>

                <p className="cp-quote">{req.note || 'Registered early interest.'}</p>

                <div className="cp-record-foot">
                  <span>
                    {status === 'Closed'
                      ? 'Closed'
                      : status === 'Contacted'
                        ? 'Founder contacted'
                        : 'Awaiting reply'}
                  </span>
                  <button
                    type="button"
                    className="cp-text-btn"
                    onClick={() => setSelectedReq(req)}
                  >
                    View request <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </article>
            )
          })
        )}
      </div>

      {selectedReq && (() => {
        const product = findProduct(selectedReq.listingId)
        const imgSrc = resolveDropImage(product)
        const status = selectedReq.status || 'New'
        return (
          <CustomerModal
            title={`Request #${String(selectedReq.id).slice(-6).toUpperCase()}`}
            onClose={() => setSelectedReq(null)}
          >
            <div className="cp-line-row" style={{ paddingTop: 0 }}>
              <span className="cp-thumb" style={{ width: 58, height: 52 }}>
                {imgSrc ? <img src={imgSrc} alt="" referrerPolicy="no-referrer" /> : 'B'}
              </span>
              <span className="cp-rowtext">
                <strong>{product?.brand || 'Brand listing'}</strong>
                <small>{selectedReq.createdAt ? formatDateIN(selectedReq.createdAt, true) : 'Submitted'}</small>
              </span>
              <span className={`cp-chip ${getChipTone(status)}`}>{status}</span>
            </div>

            <p className="cp-quote">{selectedReq.note || 'Registered early interest.'}</p>

            {status === 'New' && (
              <div className="cp-notice">
                <Info size={17} aria-hidden="true" />
                <span>You’ll see status updates here once the founder reviews your request.</span>
              </div>
            )}

            <div className="cp-btns cp-form-actions">
              <button type="button" className="cp-btn" onClick={() => setSelectedReq(null)}>
                Close
              </button>
              {product && (
                <Link
                  to={`/product/${product.id}`}
                  className="cp-btn primary"
                  onClick={() => setSelectedReq(null)}
                >
                  View drop <ArrowRight size={15} aria-hidden="true" />
                </Link>
              )}
            </div>
          </CustomerModal>
        )
      })()}

      {newOpen && (
        <CustomerModal title="Ask a founder" onClose={() => setNewOpen(false)}>
          <form onSubmit={handleNewRequest}>
            <label className="cp-field">
              Choose a brand
              <select
                required
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
              >
                {realDrops.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.brand} — {p.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="cp-field">
              Your question
              <textarea
                required
                minLength={3}
                maxLength={400}
                placeholder="Ask about availability, custom orders, or services…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>
            <div className="cp-notice">
              <Info size={17} aria-hidden="true" />
              <span>Your inquiry saves to MongoDB and appears immediately in the founder’s Lead Inbox.</span>
            </div>
            <div className="cp-btns cp-form-actions">
              <button type="button" className="cp-btn" onClick={() => setNewOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="cp-btn primary" disabled={submitting}>
                {submitting ? 'Sending…' : 'Create request'}
              </button>
            </div>
          </form>
        </CustomerModal>
      )}
    </div>
  )
}
