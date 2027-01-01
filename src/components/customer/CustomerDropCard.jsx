import { Check, Clock3, Heart, MapPin, ShoppingCart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../../hooks/useCart'
import { useMarketplace } from '../../hooks/useMarketplace'
import { resolveDropImage } from '../../utils/customerPortalHelpers'
import { formatMoney } from '../../utils/helpers'

export function CustomerDropCard({ product, compact = false, deadline = false, onOpen }) {
  const { isSaved, toggleSave } = useMarketplace()
  const { isInCart, addToCart } = useCart()
  const navigate = useNavigate()

  const saved = isSaved(product.id)
  const inCart = isInCart(`listing:${product.id}`)
  const imgSrc = resolveDropImage(product)
  const days = Number(product.days ?? 0)
  const urgent = days > 0 && days <= 7

  const handleOpen = () => {
    if (onOpen) onOpen(product)
    else navigate(`/product/${product.id}`)
  }

  const handleAdd = (e) => {
    e.stopPropagation()
    if (inCart) {
      navigate('/customer/cart')
      return
    }
    addToCart({ sourceType: 'listing', listingId: product.id }, product.brand || product.title)
  }

  return (
    <article className={`cp-card ${compact ? 'compact' : ''}`}>
      <div className="cp-photo">
        <button
          type="button"
          className="cp-photo-btn"
          aria-label={`View ${product.brand}`}
          onClick={handleOpen}
        >
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={`${product.brand} — ${product.title}`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="cp-photo-fallback" aria-hidden="true">
              {(product.brand || 'E').charAt(0).toUpperCase()}
            </span>
          )}
        </button>

        {!compact && (
          <span className={`cp-rank ${urgent ? 'urgent' : ''}`}>
            {urgent ? (
              <>
                <Clock3 size={13} aria-hidden="true" />
                {days} {days === 1 ? 'day' : 'days'} left
              </>
            ) : (
              product.rank ? `Rank #${product.rank}` : product.category || 'Live'
            )}
          </span>
        )}

        <button
          type="button"
          className={`cp-heart ${saved ? 'on' : ''}`}
          aria-pressed={saved}
          aria-label={`${saved ? 'Unsave' : 'Save'} ${product.brand}`}
          onClick={(e) => {
            e.stopPropagation()
            toggleSave(product.id)
          }}
        >
          <Heart size={compact ? 15 : 17} strokeWidth={2} />
        </button>

        {deadline && urgent && (
          <span className="cp-shop-deadline">
            <Clock3 size={12} aria-hidden="true" />
            {days}d left
          </span>
        )}
      </div>

      <div className="cp-card-info">
        <button type="button" className="cp-product-name" onClick={handleOpen}>
          {product.brand}
        </button>

        {!compact && <p>{product.title}</p>}

        <div className="cp-price">
          <strong>{formatMoney(product.price || 0)}</strong>
          {Number(product.price) > 0 && (
            <button
              type="button"
              className={`cp-add ${compact ? 'mini' : ''} ${inCart ? 'added' : ''}`}
              aria-label={inCart ? `View ${product.brand} in cart` : `Add ${product.brand} to cart`}
              onClick={handleAdd}
            >
              {inCart ? (
                <Check size={compact ? 15 : 14} strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <ShoppingCart size={compact ? 15 : 14} aria-hidden="true" />
              )}
              {!compact && (inCart ? 'In cart' : 'Add')}
            </button>
          )}
        </div>

        {!compact && (
          <div className="cp-meta">
            <MapPin size={13} aria-hidden="true" />
            <span>{product.city || 'India'}</span>
            {days > 0 && (
              <>
                <span>·</span>
                <span>{urgent && product.rank ? `Rank #${product.rank}` : `${days} days left`}</span>
              </>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
