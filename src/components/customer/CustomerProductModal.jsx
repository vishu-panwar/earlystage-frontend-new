import { ArrowUpRight, Check, Heart, MessageCircle, ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../hooks/useCart'
import { useMarketplace } from '../../hooks/useMarketplace'
import { resolveDropImage } from '../../utils/customerPortalHelpers'
import { formatMoney } from '../../utils/helpers'
import { CustomerModal } from './CustomerModal'

export function CustomerProductModal({ product, onClose }) {
  const { isSaved, toggleSave, submitInterest } = useMarketplace()
  const { isInCart, addToCart } = useCart()
  const navigate = useNavigate()

  const [inquireOpen, setInquireOpen] = useState(false)
  const [note, setNote] = useState('')
  const [sending, setSending] = useState(false)

  if (!product) return null

  const saved = isSaved(product.id)
  const inCart = isInCart(`listing:${product.id}`)
  const imgSrc = resolveDropImage(product)

  const handleSendInterest = async (e) => {
    e.preventDefault()
    if (!note.trim() || note.trim().length < 3) return
    setSending(true)
    const ok = await submitInterest(product.id, note.trim())
    setSending(false)
    if (ok) {
      setNote('')
      setInquireOpen(false)
      onClose()
      navigate('/customer/requests')
    }
  }

  return (
    <CustomerModal title={product.brand} onClose={onClose} maxWidth={520}>
      <div className="cp-detail-photo">
        {imgSrc ? (
          <img src={imgSrc} alt={`${product.brand} — ${product.title}`} referrerPolicy="no-referrer" />
        ) : (
          <span className="cp-photo-fallback" aria-hidden="true">
            {(product.brand || 'E').charAt(0).toUpperCase()}
          </span>
        )}
        <button
          type="button"
          className={`cp-heart ${saved ? 'on' : ''}`}
          aria-pressed={saved}
          aria-label={`${saved ? 'Unsave' : 'Save'} ${product.brand}`}
          onClick={() => toggleSave(product.id)}
        >
          <Heart size={18} strokeWidth={2} />
        </button>
      </div>

      <div className="cp-detail-meta">
        {product.category || 'Drop'} &nbsp;·&nbsp; {product.city || 'India'}
        {product.days > 0 ? ` \u00a0·\u00a0 ${product.days} days left` : ''}
      </div>

      <h3>{product.title}</h3>
      <p style={{ marginTop: 7, fontSize: 14.5 }}>
        {product.story || product.description || 'Emerging Indian brand featured in the live EarlyStage showcase.'}
      </p>

      <div className="cp-price cp-detail-price">
        <strong>{formatMoney(product.price || 0)}</strong>
        {product.rank && <span className="cp-chip blue">Rank #{product.rank}</span>}
      </div>

      {!inquireOpen ? (
        <div className="cp-btns" style={{ marginTop: 6 }}>
          <button
            type="button"
            className="cp-btn"
            style={{ flex: 1 }}
            onClick={() => setInquireOpen(true)}
          >
            <MessageCircle size={17} aria-hidden="true" />
            I’m interested
          </button>

          {inCart ? (
            <button
              type="button"
              className="cp-btn primary"
              style={{ flex: 1 }}
              onClick={() => {
                onClose()
                navigate('/customer/cart')
              }}
            >
              <Check size={17} aria-hidden="true" />
              View cart
            </button>
          ) : (
            <button
              type="button"
              className="cp-btn primary"
              style={{ flex: 1 }}
              onClick={() =>
                addToCart({ sourceType: 'listing', listingId: product.id }, product.brand || product.title)
              }
            >
              <ShoppingCart size={17} aria-hidden="true" />
              Add to cart
            </button>
          )}
        </div>
      ) : (
        <form onSubmit={handleSendInterest} style={{ marginTop: 12 }}>
          <label className="cp-field">
            Your question for {product.brand}
            <textarea
              required
              minLength={3}
              maxLength={400}
              placeholder="Ask about sizing, shipping, bulk orders, or services…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <div className="cp-btns cp-form-actions">
            <button type="button" className="cp-btn sm" onClick={() => setInquireOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="cp-btn primary sm" disabled={sending}>
              {sending ? 'Sending…' : 'Send inquiry'}
            </button>
          </div>
        </form>
      )}

      <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--cp-line)', display: 'flex', justifyContent: 'flex-end' }}>
        <Link
          to={`/product/${product.id}`}
          className="cp-text-btn"
          style={{ fontSize: 13.5 }}
          onClick={onClose}
        >
          Open full drop page <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </CustomerModal>
  )
}
