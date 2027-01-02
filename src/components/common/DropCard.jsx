import {
  BadgeCheck,
  Briefcase,
  Check,
  Clock3,
  Crown,
  Heart,
  MapPin,
  Package,
  ShoppingCart,
  Sparkles,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'
import { useMarketplace } from '../../hooks/useMarketplace'
import { formatMoney, formatTimeLeft, safeURL } from '../../utils/helpers'
import '../../styles/discover-editorial.css'

const RANK_LABELS = ['', 'King slot', 'Runner-up', 'Contender']

function isServiceOffer(product) {
  return Boolean(
    product?.digital ||
      product?.offerType === 'Service' ||
      product?.category === 'Software & services'
  )
}

const BRAND_PHOTO_FALLBACKS = {
  'kalyan botanicals': '/discover/kalyan.webp',
  'nirmala pantry': '/discover/nirmala.webp',
  'clay & co.': '/discover/clay.webp',
  nomadcraft: '/discover/nomad.webp',
  papertrail: '/discover/paper.webp',
  'thread & field': '/discover/thread.webp',
}

function resolveCardPhoto(photo, brand) {
  if (photo && /^\/drops\/[a-z0-9-]+\.(png|webp|jpg|svg)$/i.test(photo)) return photo
  const safe = safeURL(photo)
  if (safe) return safe
  const key = String(brand || '').trim().toLowerCase()
  return BRAND_PHOTO_FALLBACKS[key] || ''
}

export function DropCard({
  product,
  podium = false,
  displayRank = null,
  ending = false,
  previewOnly = false,
}) {
  const { user } = useAuth()
  const { addToCart, isInCart, cartItems } = useCart()
  const { isSaved, toggleSave } = useMarketplace()
  const navigate = useNavigate()

  const showMedal = podium && displayRank >= 1 && displayRank <= 3
  const rank = showMedal ? displayRank : product?.rank || displayRank
  const days = Number(product?.days ?? 60)
  const archived = Boolean(product?.archive)
  const digital = isServiceOffer(product)
  const isUrgent = !archived && !product?.upcoming && days <= 7
  const photo = resolveCardPhoto(product?.photo, product?.brand)
  const code = product?.code || 'other'
  const saved = !previewOnly && product?.id ? isSaved(product.id) : false

  const timeLabel = archived
    ? 'Graduated'
    : product?.upcoming
      ? 'Coming tomorrow'
      : days >= 60
        ? 'New today'
        : days === 1
          ? 'Last day'
          : formatTimeLeft(days)

  const tagText =
    showMedal || ending || archived || product?.upcoming
      ? timeLabel
      : displayRank
        ? `Slot #${displayRank}`
        : timeLabel

  const cartItemKey = `listing:${product?.id}`
  const inCart = !previewOnly && isInCart(cartItemKey)
  const cartQty = inCart
    ? cartItems.find((i) => i.key === cartItemKey)?.quantity || 1
    : 0
  const canCart =
    !previewOnly &&
    !archived &&
    !product?.upcoming &&
    Number(product?.price) > 0 &&
    (!user || user.role !== 'brand')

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
    addToCart(
      { sourceType: 'listing', listingId: product.id },
      product.title || product.brand
    )
  }

  const handleSave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (product?.id) toggleSave(product.id)
  }

  const cardClasses = [
    'es-dcard',
    showMedal ? `win place${rank}` : '',
    ending ? 'is-ending' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const picContent = (
    <>
      {photo ? (
        <img
          src={photo}
          alt={`${product?.brand || 'Brand'} — ${product?.title || ''}`}
          className="es-dcard-img"
          referrerPolicy="no-referrer"
          decoding="async"
          loading="lazy"
        />
      ) : code !== 'other' ? (
        <div
          className={`es-dcard-sprite product-visual v-${code}`}
          aria-hidden="true"
        />
      ) : (
        <span className="es-dcard-initial" aria-hidden="true">
          {(product?.brand || 'E').trim().charAt(0).toUpperCase()}
        </span>
      )}

      <span
        className={`es-dcard-tag ${
          archived ? 'archived' : isUrgent || ending ? 'soon' : ''
        }`}
      >
        {(isUrgent || ending) && !archived && (
          <Clock3 size={13} strokeWidth={2.2} aria-hidden="true" />
        )}
        {tagText}
      </span>
    </>
  )

  return (
    <article className={cardClasses}>
      {showMedal && (
        <>
          {rank === 1 && (
            <img
              src="/discover/crown.webp"
              alt=""
              className="es-dcard-tiara"
              aria-hidden="true"
            />
          )}
          <span
            className="es-dcard-ribbon"
            aria-label={`Rank ${rank} ${RANK_LABELS[rank]}`}
          >
            {rank !== 1 && (
              <Crown size={15} strokeWidth={2.3} aria-hidden="true" />
            )}
            <b>#{rank}</b> {RANK_LABELS[rank]}
            {rank === 1 && <Sparkles size={13} aria-hidden="true" />}
          </span>
        </>
      )}

      <div className="es-dcard-frame">
        <div className="es-dcard-media">
          {previewOnly ? (
            <div className="es-dcard-pic">{picContent}</div>
          ) : (
            <Link
              to={`/product/${product.id}`}
              className="es-dcard-pic"
              aria-label={`View ${product.title || product.brand}`}
            >
              {picContent}
            </Link>
          )}

          {!archived && !previewOnly && (
            <button
              type="button"
              className="es-dcard-save"
              aria-pressed={saved}
              aria-label={`${saved ? 'Unsave' : 'Save'} ${product.brand}`}
              onClick={handleSave}
            >
              <Heart
                size={18}
                strokeWidth={2}
                fill={saved ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        <div className="es-dcard-info">
          <div className="es-dcard-subline">
            <span className={`es-dcard-kind ${digital ? 'service' : ''}`}>
              {digital ? (
                <Briefcase size={13} strokeWidth={2.1} aria-hidden="true" />
              ) : (
                <Package size={13} strokeWidth={2.1} aria-hidden="true" />
              )}
              {digital ? 'Service' : 'Product'}
            </span>
            <small>
              {showMedal || ending || !product?.days ? (
                product?.city ? (
                  <>
                    <MapPin size={13} aria-hidden="true" />
                    <span>{product.city}</span>
                  </>
                ) : (
                  timeLabel
                )
              ) : (
                timeLabel
              )}
            </small>
          </div>

          {previewOnly ? (
            <h3 className="es-dcard-brand">
              <span>{product?.brand || 'Your brand name'}</span>
            </h3>
          ) : (
            <Link to={`/product/${product.id}`} className="es-dcard-brand">
              <span>{product?.brand}</span>
              {product?.verified && (
                <BadgeCheck size={16} aria-label="Verified brand" />
              )}
            </Link>
          )}

          {previewOnly ? (
            <p className="es-dcard-title">
              {product?.title || 'Product title goes here'}
            </p>
          ) : (
            <Link to={`/product/${product.id}`} className="es-dcard-title">
              {product?.title || 'View launch details'}
            </Link>
          )}

          <div className="es-dcard-buyrow">
            <strong>
              {Number(product?.price) > 0
                ? formatMoney(product.price)
                : product?.bidAmount
                  ? formatMoney(product.bidAmount)
                  : 'New drop'}
              {digital && Number(product?.price) > 0 && (
                <small> / session</small>
              )}
            </strong>

            {canCart ? (
              <button
                type="button"
                className={`es-dcard-btn ${inCart ? 'in-bag' : ''}`}
                aria-label={
                  inCart
                    ? `In cart (${cartQty})`
                    : `Add ${product.title || product.brand} to cart`
                }
                onClick={handleQuickCart}
              >
                {inCart ? (
                  <>
                    <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                    In cart{cartQty > 1 ? ` (${cartQty})` : ''}
                  </>
                ) : (
                  <>
                    <ShoppingCart size={15} aria-hidden="true" />
                    Add to cart
                  </>
                )}
              </button>
            ) : !previewOnly && !archived && product?.bidAmount ? (
              <span className="es-dcard-bid-pill">
                Bid {formatMoney(product.bidAmount)}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  )
}
