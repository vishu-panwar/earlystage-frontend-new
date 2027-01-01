import { Heart } from 'lucide-react'
import { useMarketplace } from '../../hooks/useMarketplace'
import { formatTimeLeft, safeURL } from '../../utils/helpers'

export function ProductVisual({
  product,
  showSave = true,
  tagText = '',
  standalone = false,
  previewOnly = false,
}) {
  const { isSaved, toggleSave } = useMarketplace()
  const photo =
    product?.photo && /^\/drops\/[a-z0-9-]+\.(png|webp|jpg|svg)$/i.test(product.photo)
      ? product.photo
      : safeURL(product?.photo)
  const code = product?.code || 'other'
  const saved = product?.id ? isSaved(product.id) : false
  const days = product?.days ?? 60
  const archived = Boolean(product?.archive)
  const label = archived ? 'Archived' : tagText || formatTimeLeft(days)

  const classes = [
    'product-visual',
    `v-${code}`,
    standalone ? 'standalone' : '',
    photo ? 'has-photo' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      {photo ? (
        <img
          src={photo}
          alt={`${product.brand} — ${product.title}`}
          className="product-visual-img"
          referrerPolicy="no-referrer"
          decoding="async"
          loading="lazy"
        />
      ) : code === 'other' ? (
        <span className="visual-initial" aria-hidden="true">
          {(product?.brand || 'E').trim().charAt(0).toUpperCase()}
        </span>
      ) : null}

      <span
        className={`visual-tag ${archived ? 'archived' : days <= 7 ? 'ending' : ''}`}
      >
        {label}
      </span>

      {showSave && !archived && !previewOnly && (
        <button
          type="button"
          className="save-btn"
          aria-pressed={saved}
          aria-label={`${saved ? 'Unsave' : 'Save'} ${product.brand}`}
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            toggleSave(product.id)
          }}
        >
          <Heart size={18} strokeWidth={2} />
        </button>
      )}
    </div>
  )
}
