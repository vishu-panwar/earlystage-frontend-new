import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Share2,
  ShoppingCart,
  Store,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { DropCard } from '../components/common/DropCard'
import { EmptyState } from '../components/common/EmptyState'
import { ProductVisual } from '../components/common/ProductVisual'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { useMarketplace } from '../hooks/useMarketplace'
import { CATEGORY_CODES } from '../utils/constants'
import {
  formatExpiryDate,
  formatMoney,
  getHostName,
  safeURL,
} from '../utils/helpers'

const NIRMALA_SAMPLE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  *{box-sizing:border-box}
  body{margin:0;background:#fff8df;color:#7a1c0c;font:15px/1.45 system-ui,-apple-system,Arial,sans-serif;text-align:center}
  header{background:#ad2812;color:#fff6d7;font:700 22px Georgia,serif;padding:13px 16px;letter-spacing:-0.02em}
  main{padding:30px 18px 26px;max-width:520px;margin:auto}
  .pill{display:inline-block;background:#ffe394;color:#6c3200;font-size:11px;font-weight:700;padding:4px 10px;border-radius:99px;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:10px}
  h1{font:700 clamp(26px,5vw,42px)/1.05 Georgia,serif;margin:0 0 10px;letter-spacing:-0.03em}
  p{margin:0 0 20px;color:#8c321f}
  .packs{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-bottom:18px}
  label{display:inline-flex;align-items:center;gap:8px;border:1.5px solid #ad2812;border-radius:40px;padding:10px 18px;cursor:pointer;font-weight:600;transition:background .15s}
  label:has(:checked){background:#ffc532;border-color:#7a1c0c}
  input{accent-color:#ad2812}
  .note{font-size:12px;color:#9d5846;margin-top:6px}
</style>
</head>
<body>
  <header>Nirmala Pantry</header>
  <main>
    <span class="pill">Small batch · Coimbatore</span>
    <h1>Meet the millet mix.</h1>
    <p>Toasted ancient grains, crisp curry leaves, and a hint of regional chilli.</p>
    <div class="packs">
      <label><input type="radio" name="pack" checked> 3 packs · ₹349</label>
      <label><input type="radio" name="pack"> 6 packs · ₹649</label>
    </div>
    <p class="note">Interactive offline store preview · No checkout enabled</p>
  </main>
</body>
</html>`

export function ProductDetailPage({ preview = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addToCart, isInCart } = useCart()
  const {
    applications,
    interests,
    activeDrops,
    findProduct,
    submitInterest,
    shareSite,
  } = useMarketplace()
  const [note, setNote] = useState('')
  const [embedLoaded, setEmbedLoaded] = useState(false)

  const product = preview
    ? (() => {
        const app = applications.find((a) => String(a.id) === String(id))
        return app
          ? {
              ...app,
              price: Number(app.price) || 0,
              code: CATEGORY_CODES[app.category] || 'other',
              days: 60,
              archive: false,
            }
          : null
      })()
    : findProduct(id)

  if (!product) {
    return (
      <div style={{ padding: '48px 0' }}>
        <EmptyState
          title="Brand unavailable"
          description="This listing may have been removed or reset."
          action={
            <Link to={preview ? '/dashboard' : '/'} className="btn btn-sm">
              {preview ? 'Back to Workspace' : 'Browse live drops'}
            </Link>
          }
        />
      </div>
    )
  }

  const websiteUrl = !product.archive ? safeURL(product.website) : ''
  const hostName = getHostName(product.website)
  const isNirmala =
    String(product.id) === '2' ||
    product.legacyId === 2 ||
    product.brand === 'Nirmala Pantry'
  const alreadyInterested = interests.some(
    (i) => String(i.listingId) === String(product.id)
  )
  const progressPct = Math.min(100, Math.max(0, ((product.days || 0) / 60) * 100))
  const related = activeDrops
    .filter((x) => String(x.id) !== String(product.id))
    .slice(0, 3)

  const handleInterest = async (e) => {
    e.preventDefault()
    const ok = await submitInterest(product.id, note)
    if (ok) {
      setNote('')
    }
  }

  return (
    <div className="anim-in">
      <Link to={preview ? '/brand/listings' : '/'} className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        {preview ? 'Back to My Brands' : 'All live drops'}
      </Link>

      <section className="detail-grid">
        <div>
          <ProductVisual product={product} showSave={!preview} standalone />
          <div className="detail-media-meta">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <MapPin size={14} aria-hidden="true" />
              {product.city} · {product.category}
            </span>
            {!preview && (
              <button
                type="button"
                className="share-inline-btn"
                onClick={() =>
                  shareSite(window.location.href, `${product.brand} on EarlyStage.in`)
                }
              >
                <Share2 size={13} aria-hidden="true" />
                Share drop
              </button>
            )}
          </div>
        </div>

        <div className="detail-info">
          <span className="kicker">
            {product.brand} {preview ? '· Preview' : product.demo ? '· Demo' : ''}
          </span>
          <h1>{product.title}</h1>

          {Number(product.price) > 0 && (
            <div className="detail-price">{formatMoney(product.price)}</div>
          )}

          <div className="detail-badges">
            <span className="badge">{product.category}</span>
            {product.stage && <span className="badge badge-neutral">{product.stage}</span>}
            {product.mode && (
              <span className="badge badge-amber">{product.mode}</span>
            )}
          </div>

          <p className="detail-story">{product.story}</p>

          {product.archive ? (
            <div className="notice-box">
              This 60-day launch has wrapped up and moved into the archive. New
              interest requests are closed.
            </div>
          ) : (
            <>
              <div className="lifespan-box">
                <div className="lifespan-row">
                  <span>
                    {preview
                      ? '60-day listing preview'
                      : `${product.days} of 60 days remaining`}
                  </span>
                  {!preview && product.expires && (
                    <span style={{ color: 'var(--muted)', fontWeight: 500 }}>
                      Ends {formatExpiryDate(product.expires)}
                    </span>
                  )}
                </div>
                <div className="progress-track">
                  <div
                    className={`progress-fill ${product.days <= 7 ? 'ending' : product.days <= 15 ? 'amber' : ''}`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="detail-actions">
                {!preview && Number(product.price) > 0 && (!user || user.role !== 'brand') && (
                  isInCart(`listing:${product.id}`) ? (
                    <Link to="/customer/cart" className="btn">
                      <ShoppingCart size={16} aria-hidden="true" />
                      In Cart · Go to Cart
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        if (!user) {
                          navigate(`/login?next=${encodeURIComponent(`/product/${product.id}`)}`)
                          return
                        }
                        addToCart({ sourceType: 'listing', listingId: product.id }, product.title || product.brand)
                      }}
                    >
                      <ShoppingCart size={16} aria-hidden="true" />
                      Add to Cart
                    </button>
                  )
                )}
                {websiteUrl && (
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                  >
                    Shop on brand site
                    <ExternalLink size={15} aria-hidden="true" />
                  </a>
                )}
                {isNirmala && !preview && (
                  <a href="#sample-store" className="btn btn-secondary">
                    <Store size={15} aria-hidden="true" />
                    Explore embedded store
                  </a>
                )}
                {preview && (
                  <Link to="/brand/auction" className="btn btn-secondary">
                    View daily auction
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                )}
              </div>

              {!preview && (
                <div className="interest-card">
                  {!user ? (
                    <div>
                      <h3>{product.offer || 'Express early interest'}</h3>
                      <p style={{ fontSize: 13.5, marginBottom: 14 }}>
                        Sign in or create a Customer account to send a note to{' '}
                        {product.brand} and save drops to your portal.
                      </p>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <Link
                          to={`/login?next=${encodeURIComponent(`/product/${product.id}`)}`}
                          className="btn btn-sm"
                        >
                          Log in to continue
                        </Link>
                        <Link
                          to={`/signup?next=${encodeURIComponent(`/product/${product.id}`)}`}
                          className="btn btn-secondary btn-sm"
                        >
                          Sign up
                        </Link>
                      </div>
                    </div>
                  ) : user.role === 'brand' ? (
                    <div className="notice-box">
                      You’re signed in with a <strong>Brand Portal</strong> account.
                      Customer interest notes are sent from Customer accounts.
                    </div>
                  ) : alreadyInterested ? (
                    <div className="notice-box green">
                      <CheckCircle2 size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
                      <span>
                        Interest saved! Track the founder’s reply inside your
                        Customer Portal.
                      </span>
                    </div>
                  ) : (
                    <form onSubmit={handleInterest}>
                      <h3>{product.offer || 'Express early interest'}</h3>
                      <p style={{ fontSize: 13.5, marginBottom: 14 }}>
                        Leave an optional question or note for {product.brand}.
                      </p>
                      <div className="field-group" style={{ marginBottom: 14 }}>
                        <label htmlFor="interest-note">Ask the founder (optional)</label>
                        <input
                          id="interest-note"
                          type="text"
                          maxLength={300}
                          placeholder="e.g. When does the next batch ship?"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                        />
                      </div>
                      <button type="submit" className="btn">
                        I’m interested
                        <ArrowRight size={15} aria-hidden="true" />
                      </button>
                      <p className="hint">
                        Stored in MongoDB under your Customer account.
                      </p>
                    </form>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {isNirmala && !product.archive && (
        <section id="sample-store" className="store-section">
          <div className="store-header">
            <div>
              <h2>Inside Nirmala Pantry</h2>
              <p>Sandboxed embedded storefront preview · Sample prices</p>
            </div>
            <span className="badge badge-green">Interactive preview</span>
          </div>
          <iframe
            title="Nirmala Pantry sample product page"
            className="store-frame"
            sandbox=""
            srcDoc={NIRMALA_SAMPLE_HTML}
          />
        </section>
      )}

      {websiteUrl && product.mode === 'Embed product page' && (
        <section className="store-section">
          <div className="store-header">
            <div>
              <h2>{product.brand} storefront</h2>
              <p>
                External sites load on request inside a sandbox. Some brands block
                embedding.
              </p>
            </div>
            <a
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              Open directly
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
          {embedLoaded ? (
            <iframe
              title={`${product.brand} external storefront`}
              className="store-frame external"
              sandbox="allow-scripts"
              referrerPolicy="no-referrer"
              src={websiteUrl}
            />
          ) : (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setEmbedLoaded(true)}
            >
              <Store size={15} aria-hidden="true" />
              Load external page · {hostName}
            </button>
          )}
        </section>
      )}

      {!preview && related.length > 0 && (
        <section className="related-section">
          <h2>More to discover</h2>
          <div className="drop-grid">
            {related.map((p) => (
              <DropCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
