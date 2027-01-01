import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DropCard } from '../components/common/DropCard'
import { useMarketplace } from '../hooks/useMarketplace'
import { CATEGORIES, CATEGORY_CODES, STOREFRONT_MODES } from '../utils/constants'

const INITIAL_FORM = {
  brand: '',
  city: '',
  title: '',
  price: '',
  category: CATEGORIES[1],
  mode: STOREFRONT_MODES[0],
  photo: '',
  website: '',
  story: '',
}

export function ApplyPage() {
  const { submitApplication } = useMarketplace()
  const navigate = useNavigate()
  const [form, setForm] = useState(INITIAL_FORM)
  const [error, setError] = useState({ field: '', message: '' })

  const isEmbed = form.mode === 'Embed product page'

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (error.field === key) setError({ field: '', message: '' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const result = await submitApplication(form)
    if (!result.ok) {
      setError({ field: result.field, message: result.error })
      return
    }
    navigate('/brand/listings')
  }

  const previewProduct = {
    id: 0,
    brand: form.brand.trim() || 'Your brand',
    title: form.title.trim() || 'Signature launch product',
    city: form.city.trim() || 'Bengaluru',
    price: Number(form.price) || 0,
    category: form.category,
    code: CATEGORY_CODES[form.category] || 'other',
    photo: form.photo.trim(),
    days: 60,
    rank: null,
    archive: false,
  }

  return (
    <div className="anim-in">
      <div className="bp-page-head">
        <div>
          <span
            style={{
              display: 'inline-block',
              fontSize: 11.5,
              fontWeight: 750,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: 'var(--bp-blue, #205bef)',
              marginBottom: 6,
            }}
          >
            For founders
          </span>
          <h1>Launch a product</h1>
          <p>
            Submit your product for a quick content review, then compete in the
            daily auction for one of 20 live 60-day spots.
          </p>
        </div>
      </div>

      <div className="bp-cols">
        <form className="bp-panel" onSubmit={handleSubmit} noValidate>
          <div className="bp-panel-title">
            <h2>Product details</h2>
            <span className="bp-chip blue">Step 1 · Review</span>
          </div>

          <div className="bp-fields">
            <label className="bp-field" htmlFor="apply-brand">
              Brand name *
              <input
                id="apply-brand"
                type="text"
                required
                minLength={2}
                maxLength={60}
                placeholder="e.g. Sahyadri Roasters"
                value={form.brand}
                onChange={(e) => setField('brand', e.target.value)}
              />
              {error.field === 'brand' && (
                <span className="field-error">{error.message}</span>
              )}
            </label>

            <label className="bp-field" htmlFor="apply-city">
              City *
              <input
                id="apply-city"
                type="text"
                required
                minLength={2}
                maxLength={70}
                placeholder="e.g. Pune"
                value={form.city}
                onChange={(e) => setField('city', e.target.value)}
              />
              {error.field === 'city' && (
                <span className="field-error">{error.message}</span>
              )}
            </label>

            <label className="bp-field" htmlFor="apply-title">
              Product name *
              <input
                id="apply-title"
                type="text"
                required
                minLength={2}
                maxLength={80}
                placeholder="e.g. Monsoon Pour-Over Kit"
                value={form.title}
                onChange={(e) => setField('title', e.target.value)}
              />
              {error.field === 'title' && (
                <span className="field-error">{error.message}</span>
              )}
            </label>

            <label className="bp-field" htmlFor="apply-price">
              Price (₹) *
              <input
                id="apply-price"
                type="number"
                required
                min={1}
                max={99999999}
                placeholder="e.g. 999"
                value={form.price}
                onChange={(e) => setField('price', e.target.value)}
              />
              {error.field === 'price' && (
                <span className="field-error">{error.message}</span>
              )}
            </label>

            <label className="bp-field" htmlFor="apply-category">
              Category
              <select
                id="apply-category"
                value={form.category}
                onChange={(e) => setField('category', e.target.value)}
              >
                {CATEGORIES.slice(1).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="bp-field" htmlFor="apply-mode">
              Storefront mode
              <select
                id="apply-mode"
                value={form.mode}
                onChange={(e) => setField('mode', e.target.value)}
              >
                {STOREFRONT_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>

            <label className="bp-field long" htmlFor="apply-photo">
              Product image URL (optional)
              <input
                id="apply-photo"
                type="url"
                maxLength={500}
                placeholder="https://example.com/product.webp"
                value={form.photo}
                onChange={(e) => setField('photo', e.target.value)}
              />
              <small>
                HTTPS only. Leave blank to use the category showcase artwork.
              </small>
              {error.field === 'photo' && (
                <span className="field-error">{error.message}</span>
              )}
            </label>

            <label className="bp-field long" htmlFor="apply-website">
              Brand product URL {isEmbed ? '*' : '(optional)'}
              <input
                id="apply-website"
                type="url"
                required={isEmbed}
                maxLength={500}
                placeholder="https://yourbrand.in/product"
                value={form.website}
                onChange={(e) => setField('website', e.target.value)}
              />
              {error.field === 'website' && (
                <span className="field-error">{error.message}</span>
              )}
            </label>

            <label className="bp-field long" htmlFor="apply-story">
              Description *
              <textarea
                id="apply-story"
                required
                minLength={10}
                maxLength={600}
                placeholder="Tell early adopters what makes this product special, how it’s made, and what feedback you’d love…"
                value={form.story}
                onChange={(e) => setField('story', e.target.value)}
              />
              <small>{form.story.length} / 600 characters</small>
              {error.field === 'story' && (
                <span className="field-error">{error.message}</span>
              )}
            </label>
          </div>

          <button type="submit" className="bp-btn primary full">
            Submit for moderation review
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>

        {/* Live Card Preview */}
        <aside className="bp-panel" style={{ position: 'sticky', top: 96 }} aria-label="Live card preview">
          <div className="bp-panel-title">
            <h2>Live drop preview</h2>
            <span className="bp-chip">60-day card</span>
          </div>
          <DropCard product={previewProduct} previewOnly />
          <p style={{ fontSize: 13, marginTop: 14 }}>
            This is how your brand will appear on the Discover feed once it wins
            a daily auction slot.
          </p>
          <div className="bp-notice" style={{ marginBottom: 0 }}>
            <span>
              Moderation usually approves clean launches quickly. After approval,
              bid tokens in Today’s Auction to go live for 60 days.
            </span>
          </div>
        </aside>
      </div>
    </div>
  )
}
