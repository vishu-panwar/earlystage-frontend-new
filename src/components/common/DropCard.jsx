import { Check, ShoppingCart } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'
import { formatBatchDate, formatMoney, formatTimeLeft } from '../../utils/helpers'
import { ProductVisual } from './ProductVisual'

const RANK_LABELS = ['', 'King slot', 'Runner-up', 'Contender']

export function DropCard({ product, podium = false, displayRank = null, previewOnly = false }) {
  const { user } = useAuth()
  const { addToCart, isInCart } = useCart()
  const navigate = useNavigate()
  const rank = podium && displayRank >= 1 && displayRank <= 3 ? displayRank : product.rank
  const showMedal = podium && displayRank >= 1 && displayRank <= 3
  const tagText =
    podium && !showMedal && rank
      ? `Rank #${rank}`
      : !podium && displayRank
        ? `Slot #${displayRank}`
        : formatTimeLeft(product.days)
  const batchDate = formatBatchDate(product.batch)
  const timeNote = product.archive
    ? 'Graduated'
    : product.bidAmount
      ? `Bid ${formatMoney(product.bidAmount)}`
      : rank
        ? formatTimeLeft(product.days)
        : product.city || ''
  const inCart = !previewOnly && isInCart(`listing:${product.id}`)
  const canCart = !previewOnly && !product.archive && Number(product.price) > 0 && (!user || user.role !== 'brand')

  const handleQuickCart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/product/${product.id}`)}`)
      return
    }
    if (inCart) {
      navigate('/customer/cart')
      return
    }
    addToCart({ sourceType: 'listing', listingId: product.id }, product.title || product.brand)
  }

  return (
    <article
      className={`drop-card ${showMedal ? `medal place-${rank}` : ''}`}
    >
      {showMedal && (
        <div className="medal-ribbon" aria-label={`Rank ${rank} ${RANK_LABELS[rank]}`}>
          <i className="medal-crown" aria-hidden="true" />
          <span className="medal-label">
            #{rank} <span className="medal-title-text">{RANK_LABELS[rank]}</span>
            {rank === 1 && (
              <span className="medal-stars" aria-hidden="true">
                ★★★★★
              </span>
            )}
          </span>
        </div>
      )}

      <ProductVisual
        product={product}
        showSave={!previewOnly}
        tagText={tagText}
        previewOnly={previewOnly}
      />

      <div className="drop-caption">
        <h3 className="drop-caption-title">
          {previewOnly ? (
            <span>{product.brand || 'Your brand name'}</span>
          ) : (
            <Link to={`/product/${product.id}`}>{product.brand}</Link>
          )}
        </h3>

        <span className="drop-subtitle">
          {product.title || 'Product title goes here'}
        </span>

        <div
          className={`drop-meta-row ${!product.archive && product.days <= 7 ? 'ending' : ''}`}
        >
          <span>{timeNote}</span>
          {batchDate && <span>· Auction {batchDate}</span>}
          {!batchDate && product.city && rank && <span>· {product.city}</span>}
        </div>

        {Number(product.price) > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 'auto' }}>
            <strong className="drop-price" style={{ marginTop: 0 }}>
              <small>Price</small>
              {formatMoney(product.price)}
            </strong>
            {canCart && (
              <button
                type="button"
                aria-label={inCart ? 'Go to cart' : `Add ${product.title} to cart`}
                onClick={handleQuickCart}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '6px 11px',
                  borderRadius: 99,
                  fontSize: 12.5,
                  fontWeight: 700,
                  border: inCart ? '1px solid #8ad2af' : '1px solid #cbd9fb',
                  background: inCart ? 'var(--green-soft)' : 'var(--blue-soft)',
                  color: inCart ? '#146c43' : 'var(--blue)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {inCart ? <Check size={13} strokeWidth={2.6} /> : <ShoppingCart size={13} />}
                {inCart ? 'In cart' : 'Add'}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
