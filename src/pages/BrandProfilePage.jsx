import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Copy,
  Download,
  Expand,
  Globe,
  Images,
  IndianRupee,
  Layers,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  Plus,
  Printer,
  Share2,
  ShoppingCart,
  Star,
  Store,
  Truck,
  Users,
  UsersRound,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { registryApi } from '../api/registryApi'
import {
  BrandCover,
  BrandMark,
  InstagramIcon,
  LinkedinIcon,
  RegistryCreateBanner,
  StarRow,
  VerifiedBadge,
} from '../components/registry/RegistryParts'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { useMarketplace } from '../hooks/useMarketplace'
import {
  compactFollowers,
  formatINR,
  isSampleEmail,
  resolveBrandLink,
  safeBrandUrl,
} from '../utils/registryHelpers'

export function BrandProfilePage() {
  const { slug } = useParams()
  const { user } = useAuth()
  const { addToCart } = useCart()
  const { showToast } = useMarketplace()
  const navigate = useNavigate()

  const [brand, setBrand] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('overview')

  const [selectedProduct, setSelectedProduct] = useState(null)
  const [galleryIndex, setGalleryIndex] = useState(null)
  const [shopOpen, setShopOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const [contactSubject, setContactSubject] = useState('Brand enquiry')
  const [contactMessage, setContactMessage] = useState('')
  const [shareOpen, setShareOpen] = useState(false)
  const [reviewsOpen, setReviewsOpen] = useState(false)
  const [reviewName, setReviewName] = useState('')
  const [reviewStars, setReviewStars] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    let active = true
    registryApi
      .getBySlug(slug)
      .then((data) => {
        if (!active) return
        setBrand(data.brand)
        setError('')
        setLoading(false)
        document.title = `${data.brand.name} | EarlyStage.in`
      })
      .catch((err) => {
        if (!active) return
        setError(err.response?.data?.error || 'Brand profile not found.')
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [slug])

  useEffect(() => {
    if (galleryIndex === null || !brand?.gallery?.length) return undefined
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') {
        setGalleryIndex((i) => (i - 1 + brand.gallery.length) % brand.gallery.length)
      }
      if (e.key === 'ArrowRight') {
        setGalleryIndex((i) => (i + 1) % brand.gallery.length)
      }
      if (e.key === 'Escape') setGalleryIndex(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [galleryIndex, brand])

  if (loading) {
    return (
      <div className="es-reg" style={{ padding: '40px 0' }}>
        <div className="reg-panel" style={{ height: 420, opacity: 0.6 }} />
      </div>
    )
  }

  if (error || !brand) {
    return (
      <div className="es-reg" style={{ padding: '48px 0' }}>
        <div className="reg-panel reg-empty">
          <h2>Page not found</h2>
          <p>{error || 'This brand profile is unavailable.'}</p>
          <Link to="/registry" className="reg-btn reg-primary">
            Browse brands
          </Link>
        </div>
      </div>
    )
  }

  const handleToggleFollow = async () => {
    if (!user) {
      showToast('Log in to follow this brand.', 'info')
      navigate(`/login?next=/brands/${brand.slug}`)
      return
    }
    try {
      const res = await registryApi.toggleFollow(brand.id)
      setBrand((prev) => ({
        ...prev,
        isFollowing: res.following,
        totalFollowers: res.totalFollowers,
      }))
      showToast(res.following ? `Following ${brand.name}` : `Unfollowed ${brand.name}`, 'info')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update follow status.', 'error')
    }
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!user) {
      showToast('Log in to post a review.', 'info')
      navigate(`/login?next=/brands/${brand.slug}`)
      return
    }
    setSubmittingReview(true)
    try {
      const res = await registryApi.addReview(brand.id, {
        name: reviewName.trim() || user.name,
        stars: reviewStars,
        text: reviewText.trim(),
      })
      setBrand(res.brand)
      setReviewText('')
      setReviewName('')
      setReviewStars(5)
      showToast('Review saved!', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not save review.', 'error')
    } finally {
      setSubmittingReview(false)
    }
  }

  const scrollTo = (id) => {
    setActiveTab(id)
    const el = document.getElementById(`bp-${id}`)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  const copyText = async (text, label = 'Copied to clipboard') => {
    try {
      await navigator.clipboard.writeText(text)
      showToast(label, 'success')
    } catch {
      showToast('Copy unavailable in this browser.', 'error')
    }
  }

  const websiteUrl = resolveBrandLink(brand, 'website')
  const igUrl = resolveBrandLink(brand, 'instagram')
  const liUrl = resolveBrandLink(brand, 'linkedin')
  const sampleEmail = isSampleEmail(brand.email)
  const shareUrl = `${window.location.origin}/brands/${brand.slug}`

  const facts = [
    [Layers, 'Category', brand.category],
    [Store, 'Business model', brand.model],
    [UsersRound, 'Team size', brand.team],
    [IndianRupee, 'Price range', brand.range],
    [Truck, 'Ships to', brand.shipping],
    [BadgeCheck, 'Ownership', brand.verified ? 'Verified' : ''],
  ].filter(([, , val]) => Boolean(val))

  const tabs = [
    ['overview', 'Overview'],
    ...(brand.products?.length ? [['products', 'Products']] : []),
    ['story', 'Our story'],
    ...(brand.gallery?.length ? [['gallery', 'Gallery']] : []),
    ...(brand.showReviews ? [['reviews', 'Reviews']] : []),
    ['contact', 'Contact'],
  ]

  const reviews = brand.reviews || []
  const ratings = brand.ratings || [0, 0, 0, 0, 0]
  const totalRatings = ratings.reduce((s, n) => s + Number(n || 0), 0)
  const avgRating = totalRatings
    ? (ratings.reduce((s, n, i) => s + Number(n || 0) * (5 - i), 0) / totalRatings).toFixed(1)
    : '0.0'

  const openContact = (subject = '') => {
    setContactSubject(subject ? `Product enquiry – ${subject}` : 'Brand enquiry')
    setContactMessage('')
    setContactOpen(true)
  }

  const handleToggleVerify = async () => {
    try {
      const res = await registryApi.verify(brand.id, !brand.verified)
      setBrand(res.brand)
      showToast(res.brand.verified ? 'Brand marked Verified.' : 'Verification removed.', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update verification.', 'error')
    }
  }

  return (
    <div className="es-reg">
      <div className="reg-row reg-between reg-trail">
        <div className="reg-row reg-crumbs">
          <Link to="/registry">Brand Registry</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span>{brand.category}</span>
          <ChevronRight size={14} aria-hidden="true" />
          <span>{brand.name}</span>
        </div>

        <div className="reg-row" style={{ gap: 16 }}>
          {user?.role === 'admin' && (
            <button type="button" className="reg-btn reg-small" onClick={handleToggleVerify}>
              <BadgeCheck size={15} />
              {brand.verified ? 'Remove badge' : 'Verify brand'}
            </button>
          )}
          {brand.canEdit ? (
            <Link to={`/registry/edit/${brand.id}`} className="reg-link">
              <Pencil size={16} /> Edit page
            </Link>
          ) : (
            <Link to="/registry/create" className="reg-link">
              <Plus size={17} strokeWidth={2.3} /> Create brand page
            </Link>
          )}
        </div>
      </div>

      {brand.isDraft && (
        <div
          style={{
            background: '#fff1c4',
            color: '#695122',
            borderRadius: 10,
            textAlign: 'center',
            fontWeight: 600,
            padding: 11,
            marginBottom: 16,
          }}
        >
          Private draft · Only visible to you and admins until published
        </div>
      )}

      {/* Identity Card */}
      <section className="reg-identity reg-panel" id="bp-overview">
        <BrandCover brand={brand} />
        <div className="reg-prof-intro">
          <BrandMark brand={brand} size={136} />
          <div className="reg-prof-title">
            <h1 className="reg-row">
              <span>{brand.name}</span>
              {brand.verified && <VerifiedBadge size={30} />}
            </h1>
            <p>{brand.bio}</p>
          </div>
          <div className="reg-row reg-brand-actions">
            {websiteUrl && !sampleEmail ? (
              <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="reg-btn reg-primary"
              >
                Visit website <ArrowUpRight size={19} strokeWidth={2.3} />
              </a>
            ) : brand.products?.length > 0 ? (
              <button
                type="button"
                className="reg-btn reg-primary"
                onClick={() => setShopOpen(true)}
              >
                {brand.website ? 'Visit website' : 'View products'}{' '}
                <ArrowUpRight size={19} strokeWidth={2.3} />
              </button>
            ) : null}

            <button
              type="button"
              className="reg-btn reg-follow-btn"
              aria-pressed={brand.isFollowing}
              onClick={handleToggleFollow}
            >
              {brand.isFollowing ? (
                <>
                  <Check size={17} strokeWidth={2.3} /> Following
                </>
              ) : (
                <>
                  <Plus size={17} strokeWidth={2.3} /> Follow
                </>
              )}
            </button>

            <button
              type="button"
              className="reg-btn reg-round"
              aria-label="Share profile"
              onClick={() => setShareOpen(true)}
            >
              <Share2 size={19} />
            </button>
          </div>
        </div>

        <div className="reg-row reg-prof-meta">
          <span className="reg-row">
            <MapPin size={17} /> {brand.city}
          </span>
          {brand.year && (
            <>
              <i aria-hidden="true" />
              <span className="reg-row">
                <CalendarDays size={17} /> Founded in {brand.year}
              </span>
            </>
          )}
          <i aria-hidden="true" />
          <span className="reg-row">
            <Users size={17} /> {compactFollowers(brand.totalFollowers)} followers
          </span>
          {brand.showReviews && totalRatings > 0 && (
            <>
              <i aria-hidden="true" />
              <span className="reg-row">
                <Star size={17} className="reg-star-svg" />
                <b>{avgRating}</b> ({totalRatings} ratings)
              </span>
            </>
          )}
        </div>

        <div className="reg-row reg-tabs">
          <div className="reg-row reg-anchors">
            {tabs.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`reg-plain ${activeTab === id ? 'active' : ''}`}
                onClick={() => scrollTo(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="reg-row reg-socials">
            {igUrl && !sampleEmail && (
              <a href={igUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <InstagramIcon size={19} />
              </a>
            )}
            {liUrl && !sampleEmail && (
              <a href={liUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <LinkedinIcon size={19} />
              </a>
            )}
            {websiteUrl && !sampleEmail && (
              <a href={websiteUrl} target="_blank" rel="noopener noreferrer" aria-label="Website">
                <Globe size={19} />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Story + Facts */}
      <section className="reg-about-grid" id="bp-story">
        <div className={`reg-founder-story ${brand.portrait ? '' : 'no-photo'}`}>
          {brand.portrait && (
            <div className="reg-portrait">
              <img src={brand.portrait} alt={brand.founder || brand.name} />
            </div>
          )}
          <div className="reg-story">
            <h2>Our story</h2>
            {(brand.story || '')
              .split(/\n+/)
              .filter(Boolean)
              .map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            {brand.founder && (
              <>
                <div className="reg-author">{brand.founder}</div>
                <div className="reg-row reg-job">
                  <span>{brand.role || 'Founder'}</span>
                </div>
              </>
            )}
          </div>
        </div>

        <aside className="reg-facts reg-panel">
          <h3>Brand at a glance</h3>
          {facts.map(([Icon, label, val]) => (
            <div key={label} className="reg-fact reg-row reg-between">
              <span className="reg-row">
                <Icon size={17} /> {label}
              </span>
              <strong className={`reg-row ${label === 'Ownership' && val === 'Verified' ? 'reg-green' : ''}`}>
                {label === 'Ownership' && val === 'Verified' && <CircleCheck size={16} />}
                {val}
              </strong>
            </div>
          ))}
        </aside>
      </section>

      {/* Products */}
      {brand.products?.length > 0 && (
        <section className="reg-group" id="bp-products">
          <div className="reg-row reg-between reg-section-head">
            <h2>Our products</h2>
            <button type="button" className="reg-plain reg-link" onClick={() => setShopOpen(true)}>
              Shop all products <ArrowUpRight size={18} strokeWidth={2.2} />
            </button>
          </div>
          <div className="reg-product-grid">
            {brand.products.map((p, idx) => (
              <article key={p.id || idx} className="reg-product reg-panel">
                <div className="reg-packshot">
                  <button
                    type="button"
                    className="reg-full-img"
                    aria-label={`View ${p.name}`}
                    onClick={() => setSelectedProduct(p)}
                  >
                    {p.image ? <img src={p.image} alt={p.name} /> : null}
                  </button>
                </div>
                <div className="reg-product-data">
                  <h3>{p.name}</h3>
                  <div className="reg-row reg-between reg-product-sub">
                    <span>{p.size || ''}</span>
                    {p.rating && (
                      <span className="reg-row" style={{ gap: 4, fontWeight: 600 }}>
                        <Star size={14} className="reg-star-svg" /> {p.rating}
                      </span>
                    )}
                  </div>
                  <div className="reg-row reg-between reg-product-price">
                    <strong>{formatINR(p.price)}</strong>
                    <button
                      type="button"
                      className="reg-plain reg-link"
                      style={{ fontSize: 14.5 }}
                      onClick={() => setSelectedProduct(p)}
                    >
                      Shop now <ArrowUpRight size={16} strokeWidth={2.2} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Gallery */}
      {brand.gallery?.length > 0 && (
        <section className="reg-group" id="bp-gallery">
          <div className="reg-row reg-between reg-section-head">
            <h2>Behind the brand</h2>
            <button type="button" className="reg-plain reg-link" onClick={() => setGalleryIndex(0)}>
              <Images size={18} /> View gallery
            </button>
          </div>
          <div className="reg-photos">
            {brand.gallery.slice(0, 3).map((item, idx) => (
              <button
                key={idx}
                type="button"
                className="reg-gallery-item"
                onClick={() => setGalleryIndex(idx)}
              >
                <img src={item.image} alt={item.title || `Photo ${idx + 1}`} />
                <span className="reg-overlay" aria-hidden="true" />
                <span className="reg-row reg-between reg-gallery-label">
                  {item.title}
                  <Expand size={18} aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Reviews */}
      {brand.showReviews && (
        <section className="reg-group" id="bp-reviews">
          <div className="reg-row reg-between reg-section-head">
            <h2>Customer reviews</h2>
            <button type="button" className="reg-plain reg-link" onClick={() => setReviewsOpen(true)}>
              {totalRatings ? 'See all reviews' : 'Write a review'}{' '}
              <ArrowRight size={17} strokeWidth={2.2} />
            </button>
          </div>
          {totalRatings > 0 ? (
            <div className="reg-review-grid">
              <div className="reg-score reg-panel">
                <div className="reg-row reg-score-head">
                  <strong>{avgRating}</strong>
                  <div>
                    <StarRow size={18} count={Math.round(Number(avgRating)) || 5} />
                    <div style={{ fontSize: 14, color: 'var(--reg-grey)', marginTop: 4 }}>
                      {totalRatings} ratings
                    </div>
                  </div>
                </div>
                <div className="reg-ratings">
                  {ratings.map((val, i) => {
                    const pct = totalRatings ? Math.round((Number(val || 0) * 100) / totalRatings) : 0
                    return (
                      <div key={i} className="reg-row">
                        <span style={{ width: 10 }}>{5 - i}</span>
                        <div className="reg-track">
                          <i style={{ width: `${pct}%` }} />
                        </div>
                        <span style={{ width: 32, textAlign: 'right', color: 'var(--reg-grey)' }}>
                          {pct}%
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {reviews.slice(0, 2).map((r, i) => {
                const initials = (r.name || 'M')
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join('')
                  .toUpperCase()
                const prod = brand.products?.find((p) => p.id === r.product)
                return (
                  <article key={i} className="reg-review reg-panel">
                    <div className="reg-row reg-review-top">
                      <div
                        className="reg-initial"
                        style={{
                          background: i % 2 ? '#e4e2ff' : '#fbe3d1',
                          color: i % 2 ? '#583bad' : '#8b401c',
                        }}
                      >
                        {initials}
                      </div>
                      <div style={{ flex: 1 }}>
                        <h4>{r.name}</h4>
                        {r.verified ? (
                          <div className="reg-row reg-buyer">
                            <CircleCheck size={14} /> Verified purchase
                          </div>
                        ) : (
                          <small style={{ color: 'var(--reg-grey)' }}>Community review</small>
                        )}
                      </div>
                      <StarRow size={15} count={r.stars} />
                    </div>
                    <p>“{r.text}”</p>
                    {prod && (
                      <div className="reg-row reg-reviewed-item">
                        <div className="reg-mini-prod">
                          {prod.image && <img src={prod.image} alt={prod.name} />}
                        </div>
                        <span>{prod.name}</span>
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          ) : (
            <p style={{ color: 'var(--reg-grey)' }}>No reviews yet. Be the first to review!</p>
          )}
        </section>
      )}

      {/* Business & Contact */}
      <section className="reg-group" id="bp-contact">
        {brand.commerce?.trustBadges?.length > 0 && (
          <div className="reg-panel" style={{ padding: '18px 22px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <strong style={{ fontSize: 15, display: 'block', marginBottom: 6 }}>
                Registrations, Licences &amp; Direct Commerce
              </strong>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {brand.commerce.trustBadges.map((tb) => (
                  <span key={tb.label} className="reg-tag" style={{ background: '#e1f7eb', color: '#158859' }}>
                    {tb.label}: {tb.value}
                  </span>
                ))}
                <span className="reg-tag" style={{ background: '#eef4ff', color: '#215def' }}>
                  0% Platform Fee · Direct to Brand
                </span>
              </div>
            </div>
            <span style={{ fontSize: 12.5, color: '#595f6b' }}>
              Status: {brand.commerce.verificationStatus || 'Self-Declared'}
            </span>
          </div>
        )}
        {(brand.commerce?.legal?.grievanceOfficerName || brand.commerce?.legal?.returnPolicy) && (
          <div className="reg-panel" style={{ padding: '16px 22px', marginBottom: 20, fontSize: 13.5, color: '#464d57', display: 'flex', flexWrap: 'wrap', gap: 18, justifyContent: 'space-between' }}>
            {brand.commerce.legal.grievanceOfficerName && (
              <span>
                <strong>Grievance Officer:</strong> {brand.commerce.legal.grievanceOfficerName}
                {brand.commerce.legal.grievanceEmail ? ` (${brand.commerce.legal.grievanceEmail})` : ''}
              </span>
            )}
            <span>
              <strong>Origin:</strong> {brand.commerce.legal.countryOfOrigin || 'India'}
            </span>
            {brand.commerce.legal.returnPolicy && (
              <span>
                <strong>Returns:</strong> {brand.commerce.legal.returnPolicy}
              </span>
            )}
          </div>
        )}
        <div className="reg-row reg-between reg-section-head">
          <h2>Business &amp; contact</h2>
          {brand.kit?.name && (
            <a
              href={registryApi.pressKitUrl(brand.slug)}
              className="reg-link"
              download={brand.kit.name}
            >
              <Download size={18} /> Download press kit
            </a>
          )}
        </div>
        <div className={`reg-panel reg-business-panel ${!brand.enquiries ? 'no-contact' : ''}`}>
          <div className="reg-contact-grid">
            {brand.website && (
              <button
                type="button"
                className="reg-contact-box"
                onClick={() =>
                  websiteUrl && !sampleEmail
                    ? window.open(websiteUrl, '_blank', 'noopener,noreferrer')
                    : copyText(brand.website, 'Website copied')
                }
              >
                <Globe size={20} />
                <div>
                  <div className="reg-key">Website</div>
                  <div className="reg-val">{brand.website}</div>
                </div>
                <ArrowUpRight size={17} style={{ marginLeft: 'auto' }} />
              </button>
            )}
            {brand.email && (
              <button type="button" className="reg-contact-box" onClick={() => openContact()}>
                <Mail size={20} />
                <div>
                  <div className="reg-key">Email</div>
                  <div className="reg-val">{brand.email}</div>
                </div>
                <ArrowUpRight size={17} style={{ marginLeft: 'auto' }} />
              </button>
            )}
            {brand.instagram && (
              <button
                type="button"
                className="reg-contact-box"
                onClick={() =>
                  igUrl && !sampleEmail
                    ? window.open(igUrl, '_blank', 'noopener,noreferrer')
                    : copyText(brand.instagram, 'Instagram handle copied')
                }
              >
                <InstagramIcon size={20} />
                <div>
                  <div className="reg-key">Instagram</div>
                  <div className="reg-val">{brand.instagram}</div>
                </div>
                <ArrowUpRight size={17} style={{ marginLeft: 'auto' }} />
              </button>
            )}
            <button
              type="button"
              className="reg-contact-box"
              onClick={() => copyText(brand.city, 'Location copied')}
            >
              <MapPin size={20} />
              <div>
                <div className="reg-key">Head office</div>
                <div className="reg-val">{brand.city}</div>
              </div>
              <Copy size={15} style={{ marginLeft: 'auto' }} />
            </button>
            {(brand.links || []).map((l, idx) => (
              <a
                key={idx}
                href={safeBrandUrl(l.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="reg-contact-box"
              >
                <Link2 size={20} />
                <div>
                  <div className="reg-key">{l.label}</div>
                  <div className="reg-val">{l.url}</div>
                </div>
                <ArrowUpRight size={17} style={{ marginLeft: 'auto' }} />
              </a>
            ))}
          </div>

          {brand.enquiries && (
            <div className="reg-wholesale">
              <div className="reg-row reg-availability">
                <span className="reg-live" style={{ marginLeft: 0 }} />
                {brand.partnerships ? 'Open to partnerships' : 'Get in touch'}
              </div>
              <p>
                {brand.partnerships
                  ? 'For retail orders, corporate gifts or creator collaborations, talk to our team.'
                  : 'Ask the brand about its products and availability.'}
              </p>
              <button
                type="button"
                className="reg-btn reg-primary"
                onClick={() => openContact()}
              >
                <MessageCircle size={18} /> Contact brand
              </button>
            </div>
          )}
        </div>
      </section>

      <RegistryCreateBanner />

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="reg-modal-backdrop" onClick={() => setSelectedProduct(null)}>
          <div className="reg-modal" onClick={(e) => e.stopPropagation()}>
            <div className="reg-modal-head">
              <h2>{selectedProduct.name}</h2>
              <button
                type="button"
                className="reg-btn reg-round"
                style={{ width: 34, height: 34 }}
                onClick={() => setSelectedProduct(null)}
              >
                <X size={17} />
              </button>
            </div>
            <div className="reg-modal-body">
              {selectedProduct.image && (
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  style={{
                    width: '100%',
                    maxHeight: '50dvh',
                    objectFit: 'contain',
                    borderRadius: 12,
                    marginBottom: 14,
                  }}
                />
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong style={{ fontSize: 22 }}>{formatINR(selectedProduct.price)}</strong>
                <span style={{ color: '#595f6b' }}>{selectedProduct.size}</span>
              </div>
              <p style={{ color: '#464d57', marginBottom: 10 }}>
                {selectedProduct.description || brand.bio}
              </p>
              <p style={{ fontSize: 13.5, color: '#6c717d' }}>
                {brand.name} · {brand.shipping || brand.city}
              </p>
              <div className="reg-modal-actions">
                {(!user || user.role !== 'brand') && (
                  <button
                    type="button"
                    className="reg-btn reg-primary"
                    onClick={async () => {
                      if (!user) {
                        navigate(`/login?next=${encodeURIComponent(`/brands/${brand.slug}`)}`)
                        return
                      }
                      const ok = await addToCart(
                        { sourceType: 'registry', brandProfileId: brand.id, productId: selectedProduct.id },
                        selectedProduct.name
                      )
                      if (ok) setSelectedProduct(null)
                    }}
                  >
                    <ShoppingCart size={16} /> Add to Cart
                  </button>
                )}
                {safeBrandUrl(selectedProduct.url) ? (
                  <a
                    href={safeBrandUrl(selectedProduct.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="reg-btn"
                  >
                    Shop on website <ArrowUpRight size={17} />
                  </a>
                ) : (
                  <button
                    type="button"
                    className="reg-btn"
                    onClick={() => {
                      const prodName = selectedProduct.name
                      setSelectedProduct(null)
                      openContact(prodName)
                    }}
                  >
                    Enquire
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shop All Modal */}
      {shopOpen && (
        <div className="reg-modal-backdrop" onClick={() => setShopOpen(false)}>
          <div className="reg-modal" onClick={(e) => e.stopPropagation()}>
            <div className="reg-modal-head">
              <h2>{brand.name} Catalogue</h2>
              <button
                type="button"
                className="reg-btn reg-round"
                style={{ width: 34, height: 34 }}
                onClick={() => setShopOpen(false)}
              >
                <X size={17} />
              </button>
            </div>
            <div className="reg-modal-body">
              <p style={{ marginBottom: 14, color: '#595f6b' }}>{brand.bio}</p>
              <div style={{ display: 'grid', gap: 10 }}>
                {brand.products.map((p, i) => (
                  <button
                    key={p.id || i}
                    type="button"
                    onClick={() => {
                      setShopOpen(false)
                      setSelectedProduct(p)
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      padding: 10,
                      border: '1px solid #e7e6de',
                      borderRadius: 12,
                      background: '#fff',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    {p.image && (
                      <img
                        src={p.image}
                        alt={p.name}
                        style={{ width: 64, height: 50, objectFit: 'cover', borderRadius: 8 }}
                      />
                    )}
                    <div style={{ flex: 1 }}>
                      <strong style={{ display: 'block' }}>{p.name}</strong>
                      <span style={{ fontSize: 13.5, color: '#595f6b' }}>{formatINR(p.price)}</span>
                    </div>
                    <ChevronRight size={18} />
                  </button>
                ))}
              </div>
              {brand.sample && (
                <p style={{ fontSize: 13, color: '#6c717d', marginTop: 14 }}>
                  Sample catalogue for showcase. No orders or payments are processed.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Gallery Lightbox */}
      {galleryIndex !== null && brand.gallery[galleryIndex] && (
        <div className="reg-modal-backdrop" onClick={() => setGalleryIndex(null)}>
          <div className="reg-modal wide" onClick={(e) => e.stopPropagation()}>
            <div className="reg-modal-head">
              <h2>{brand.gallery[galleryIndex].title || 'Behind the brand'}</h2>
              <button
                type="button"
                className="reg-btn reg-round"
                style={{ width: 34, height: 34 }}
                onClick={() => setGalleryIndex(null)}
              >
                <X size={17} />
              </button>
            </div>
            <div className="reg-modal-body">
              <img
                src={brand.gallery[galleryIndex].image}
                alt={brand.gallery[galleryIndex].title}
                style={{ width: '100%', maxHeight: '60dvh', objectFit: 'contain', borderRadius: 12 }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
                <button
                  type="button"
                  className="reg-btn reg-round"
                  onClick={() =>
                    setGalleryIndex((galleryIndex - 1 + brand.gallery.length) % brand.gallery.length)
                  }
                >
                  <ChevronLeft size={19} />
                </button>
                <span>
                  {galleryIndex + 1} / {brand.gallery.length}
                </span>
                <button
                  type="button"
                  className="reg-btn reg-round"
                  onClick={() => setGalleryIndex((galleryIndex + 1) % brand.gallery.length)}
                >
                  <ChevronRight size={19} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reviews & Write Review Modal */}
      {reviewsOpen && (
        <div className="reg-modal-backdrop" onClick={() => setReviewsOpen(false)}>
          <div className="reg-modal" onClick={(e) => e.stopPropagation()}>
            <div className="reg-modal-head">
              <h2>Reviews · {brand.name}</h2>
              <button
                type="button"
                className="reg-btn reg-round"
                style={{ width: 34, height: 34 }}
                onClick={() => setReviewsOpen(false)}
              >
                <X size={17} />
              </button>
            </div>
            <div className="reg-modal-body">
              <form onSubmit={handleReviewSubmit} style={{ marginBottom: 20, paddingBottom: 18, borderBottom: '1px solid #e7e6de' }}>
                <label>
                  Your name
                  <input
                    maxLength={40}
                    placeholder={user?.name || 'Your name'}
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                  />
                </label>
                <label>
                  Rating
                  <select
                    value={reviewStars}
                    onChange={(e) => setReviewStars(Number(e.target.value))}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5 stars
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Review
                  <textarea
                    required
                    minLength={4}
                    maxLength={400}
                    rows={3}
                    placeholder="Share your honest experience..."
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                  />
                </label>
                <button
                  type="submit"
                  className="reg-btn reg-primary"
                  disabled={submittingReview}
                >
                  {submittingReview ? 'Saving...' : user ? 'Post review' : 'Log in to post review'}
                </button>
              </form>

              <div style={{ display: 'grid', gap: 12 }}>
                {reviews.map((r, i) => (
                  <div
                    key={i}
                    style={{
                      padding: 14,
                      border: '1px solid #e7e6de',
                      borderRadius: 12,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <strong>{r.name}</strong>
                      <StarRow size={14} count={r.stars} />
                    </div>
                    <p style={{ fontSize: 14.5, color: '#363d47' }}>“{r.text}”</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Contact Brand Modal */}
      {contactOpen && (
        <div className="reg-modal-backdrop" onClick={() => setContactOpen(false)}>
          <div className="reg-modal" onClick={(e) => e.stopPropagation()}>
            <div className="reg-modal-head">
              <h2>Contact {brand.name}</h2>
              <button
                type="button"
                className="reg-btn reg-round"
                style={{ width: 34, height: 34 }}
                onClick={() => setContactOpen(false)}
              >
                <X size={17} />
              </button>
            </div>
            <div className="reg-modal-body">
              <p style={{ fontSize: 14, color: '#595f6b', marginBottom: 14 }}>
                {sampleEmail
                  ? 'Sample brand profile — message opens your email app without sending automatically.'
                  : `Review your message in your email app before sending to ${brand.email}.`}
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  const to = sampleEmail ? '' : brand.email
                  window.location.href = `mailto:${encodeURIComponent(to).replace('%40', '@')}?subject=${encodeURIComponent(contactSubject)}&body=${encodeURIComponent(contactMessage)}`
                }}
              >
                <label>
                  Subject
                  <input
                    required
                    maxLength={110}
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                  />
                </label>
                <label>
                  Message
                  <textarea
                    required
                    rows={4}
                    maxLength={800}
                    placeholder="Introduce yourself and tell the team what you need."
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                  />
                </label>
                <div className="reg-modal-actions">
                  <button
                    type="button"
                    className="reg-btn"
                    onClick={() => copyText(contactMessage, 'Message copied')}
                  >
                    Copy text
                  </button>
                  <button type="submit" className="reg-btn reg-primary">
                    Open email app <ArrowUpRight size={17} />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Share & Print Modal */}
      {shareOpen && (
        <div className="reg-modal-backdrop" onClick={() => setShareOpen(false)}>
          <div className="reg-modal" onClick={(e) => e.stopPropagation()}>
            <div className="reg-modal-head">
              <h2>Share {brand.name}</h2>
              <button
                type="button"
                className="reg-btn reg-round"
                style={{ width: 34, height: 34 }}
                onClick={() => setShareOpen(false)}
              >
                <X size={17} />
              </button>
            </div>
            <div className="reg-modal-body">
              <label>
                Public profile URL
                <input readOnly value={shareUrl} onFocus={(e) => e.target.select()} />
              </label>
              <div className="reg-modal-actions">
                <button
                  type="button"
                  className="reg-btn"
                  onClick={() => {
                    setShareOpen(false)
                    setTimeout(() => window.print(), 100)
                  }}
                >
                  <Printer size={16} /> Print / PDF
                </button>
                <button
                  type="button"
                  className="reg-btn reg-primary"
                  onClick={() => copyText(shareUrl, 'Brand URL copied!')}
                >
                  <Copy size={16} /> Copy link
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
