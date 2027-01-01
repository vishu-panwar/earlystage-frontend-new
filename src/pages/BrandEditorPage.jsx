import {
  ArrowUpRight,
  CalendarDays,
  Camera,
  ChevronRight,
  Circle,
  CircleCheck,
  CloudCheck,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  ImagePlus,
  Link2,
  LockKeyhole,
  Mail,
  MapPin,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { registryApi } from '../api/registryApi'
import {
  BrandCover,
  BrandMark,
  InstagramIcon,
  LinkedinIcon,
  SwipeUnderline,
  VerifiedBadge,
} from '../components/registry/RegistryParts'
import { useAuth } from '../hooks/useAuth'
import { useMarketplace } from '../hooks/useMarketplace'
import {
  BUSINESS_MODELS,
  compressImageToWebp,
  emptyBrand,
  formatINR,
  readPdfAsDataUrl,
  REGISTRY_CATEGORIES,
  safeBrandUrl,
  SHIPPING_OPTIONS,
  slugifyBrand,
  TEAM_SIZES,
} from '../utils/registryHelpers'

const YEARS = Array.from(
  { length: new Date().getFullYear() - 1979 },
  (_, i) => String(new Date().getFullYear() - i)
)

const CHECK_LABELS = [
  'Brand identity',
  'Story & founder',
  'Business details',
  'Products & gallery',
  'Contact & social links',
]

export function BrandEditorPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { showToast } = useMarketplace()
  const navigate = useNavigate()

  const [form, setForm] = useState(() => emptyBrand())
  const [customSlug, setCustomSlug] = useState(false)
  const [slugStatus, setSlugStatus] = useState({ checked: false, available: false, reason: '' })
  const [permission, setPermission] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(Boolean(id))
  const [ownedPages, setOwnedPages] = useState([])
  const [itemModal, setItemModal] = useState(null) // { kind: 'product'|'photo'|'link'|'founder', index, data }
  const [previewOpen, setPreviewOpen] = useState(false)

  const coverInputRef = useRef(null)
  const logoInputRef = useRef(null)
  const kitInputRef = useRef(null)

  useEffect(() => {
    let active = true
    if (user) {
      registryApi
        .mine()
        .then((res) => {
          if (active) setOwnedPages(res.owned || [])
        })
        .catch(() => {})
    }
    if (id) {
      registryApi
        .getBySlug(id)
        .then((res) => {
          if (!active) return
          setForm({ ...emptyBrand(), ...res.brand })
          setCustomSlug(true)
          setLoading(false)
        })
        .catch((err) => {
          if (!active) return
          showToast(err.response?.data?.error || 'Could not load brand page.', 'error')
          setLoading(false)
          navigate('/registry/create', { replace: true })
        })
    }
    return () => {
      active = false
    }
  }, [id, user, navigate, showToast])

  useEffect(() => {
    const clean = slugifyBrand(form.slug)
    if (!clean) return undefined
    let active = true
    const t = setTimeout(() => {
      registryApi
        .slugCheck(clean, form.id || '')
        .then((res) => {
          if (active) setSlugStatus({ checked: true, available: res.available, reason: res.reason || '' })
        })
        .catch(() => {})
    }, 280)
    return () => {
      active = false
      clearTimeout(t)
    }
  }, [form.slug, form.id])

  const setField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'name' && !customSlug) {
        next.slug = slugifyBrand(value)
      }
      return next
    })
  }

  const handleImagePick = async (file, key) => {
    if (!file) return
    try {
      const dataUrl = await compressImageToWebp(file)
      setForm((prev) => ({
        ...prev,
        [key]: dataUrl,
        ...(key === 'cover' ? { thumbnail: dataUrl, coverText: false } : {}),
      }))
      showToast(`${key === 'logo' ? 'Logo' : 'Cover'} updated.`, 'success')
    } catch (err) {
      showToast(err.message, 'error')
    }
  }

  const handleKitPick = async (file) => {
    if (!file) return
    try {
      const data = await readPdfAsDataUrl(file)
      setForm((prev) => ({
        ...prev,
        kit: { sample: false, name: file.name, size: file.size, data },
      }))
      showToast('Press kit PDF attached.', 'success')
    } catch (err) {
      showToast(err.message, 'error')
    }
  }

  const persist = async (asDraft = false) => {
    if (!user) {
      showToast('Please log in first to save or publish your brand page.', 'info')
      navigate('/login?next=/registry/create')
      return
    }
    if (!asDraft && !permission) {
      showToast('Please confirm authorisation before publishing.', 'error')
      return
    }
    if (!form.name.trim() || !form.category || !form.slug.trim()) {
      showToast('Brand name, category, and public page URL are required.', 'error')
      return
    }
    setSaving(true)
    try {
      const payload = { ...form, isDraft: asDraft }
      const res = form.id
        ? await registryApi.update(form.id, payload)
        : await registryApi.create(payload)
      setForm({ ...emptyBrand(), ...res.brand })
      showToast(asDraft ? 'Draft saved to MongoDB!' : 'Brand page published live!', 'success')
      if (!asDraft) {
        navigate(`/brands/${res.brand.slug}`)
      }
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not save brand page.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const flags = [
    Boolean(form.name.trim() && form.category && form.slug.trim() && slugStatus.available),
    Boolean(form.story.trim()),
    Boolean(form.city.trim()),
    Boolean(form.products.length || form.gallery.length),
    Boolean(form.email.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())),
  ]
  const doneCount = flags.filter(Boolean).length

  if (loading) {
    return (
      <div className="es-reg" style={{ padding: '40px 0' }}>
        <div className="reg-panel" style={{ height: 380, opacity: 0.6 }} />
      </div>
    )
  }

  return (
    <div className="es-reg">
      <div className="reg-row reg-between reg-ed-breadcrumb">
        <div className="reg-row reg-crumbs">
          <Link to="/registry">Brand Registry</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span>{form.id ? `Edit ${form.name}` : 'Create brand page'}</span>
        </div>
        <span className="reg-row" style={{ gap: 7, fontSize: 14, color: '#646972' }}>
          <CloudCheck size={18} color="#158859" />
          <span>{user ? 'Saves directly to MongoDB' : 'Log in to save & publish'}</span>
        </span>
      </div>

      {ownedPages.length > 0 && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
          <span style={{ fontSize: 13.5, fontWeight: 600, color: '#595f6b', alignSelf: 'center' }}>
            Your pages:
          </span>
          {ownedPages.map((p) => (
            <Link key={p.id} to={`/registry/edit/${p.id}`} className="reg-owned-chip">
              <Pencil size={13} />
              {p.name}
              <span style={{ fontSize: 11.5, color: p.isDraft ? '#b26b00' : '#158859' }}>
                {p.isDraft ? 'Draft' : 'Live'}
              </span>
            </Link>
          ))}
        </div>
      )}

      <div
        style={{
          marginBottom: 20,
          padding: '14px 18px',
          borderRadius: 14,
          background: 'linear-gradient(135deg, #eef6ff 0%, #fff9e6 100%)',
          border: '1px solid #cde0fc',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <strong style={{ display: 'block', fontSize: 14.5, color: '#121419' }}>
            Permanent Brand Registry · 0% Commission
          </strong>
          <span style={{ fontSize: 13, color: '#42516b' }}>
            Your public page stays live even after your 60-day drop ends. Add your Razorpay/UPI link, India Post/courier API, and GST/licences in Settings.
          </span>
        </div>
        <Link to="/brand/profile" className="reg-btn reg-small">
          Configure Brand Profile
        </Link>
      </div>

      <div className="reg-row reg-between reg-ed-intro">
        <div>
          <h1>
            {form.id ? 'Edit your ' : 'Create your '}
            <span className="reg-blue">
              <SwipeUnderline>brand page</SwipeUnderline>
            </span>
            <span style={{ color: 'var(--reg-tomato)' }}>.</span>
          </h1>
          <p>Add the details people will see when they visit your public page.</p>
        </div>
        <div className="reg-row reg-ed-actions">
          <button
            type="button"
            className="reg-plain reg-link"
            onClick={() => {
              setForm(emptyBrand())
              setCustomSlug(false)
              navigate('/registry/create')
            }}
          >
            Start blank
          </button>
          <button type="button" className="reg-btn" onClick={() => setPreviewOpen(true)}>
            <Eye size={18} /> Preview
          </button>
          <button
            type="button"
            className="reg-btn reg-primary"
            disabled={saving}
            onClick={() => persist(false)}
          >
            {saving ? 'Publishing...' : 'Publish page'} <ArrowUpRight size={19} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      <div className="reg-ed-columns">
        {/* Left Form */}
        <div className="reg-ed-form">
          {/* 1. Brand identity */}
          <section className="reg-panel reg-ed-panel" id="ed-sec-0">
            <div className="reg-row reg-between reg-ed-head">
              <h3>Brand identity</h3>
            </div>
            <div className="reg-ed-media">
              <BrandCover brand={form} editable />
              <button
                type="button"
                className="reg-btn reg-small reg-ed-change-cover"
                onClick={() => coverInputRef.current?.click()}
              >
                <Camera size={15} /> Change cover
              </button>
              <div className="reg-row reg-between reg-ed-overline">
                <div className="reg-ed-mark-wrap">
                  <BrandMark brand={form} size={90} />
                  <button
                    type="button"
                    className="reg-ed-camera"
                    aria-label="Change brand logo"
                    onClick={() => logoInputRef.current?.click()}
                  >
                    <Camera size={15} />
                  </button>
                </div>
                <span style={{ fontSize: 13, color: '#757a84' }}>Cover image · 3:1 ratio</span>
              </div>
              <input
                ref={coverInputRef}
                type="file"
                hidden
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  handleImagePick(e.target.files?.[0], 'cover')
                  e.target.value = ''
                }}
              />
              <input
                ref={logoInputRef}
                type="file"
                hidden
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  handleImagePick(e.target.files?.[0], 'logo')
                  e.target.value = ''
                }}
              />
            </div>

            <div className="reg-ed-fields">
              <label className="reg-ed-field">
                <span className="reg-ed-field-label">
                  Brand name <i className="reg-req">*</i>
                </span>
                <span className="reg-input-box">
                  <input
                    maxLength={64}
                    placeholder="Your brand name"
                    value={form.name}
                    onChange={(e) => setField('name', e.target.value)}
                  />
                </span>
              </label>

              <label className="reg-ed-field">
                <span className="reg-ed-field-label">
                  Category <i className="reg-req">*</i>
                </span>
                <span className="reg-input-box">
                  <select value={form.category} onChange={(e) => setField('category', e.target.value)}>
                    <option value="">Choose…</option>
                    {REGISTRY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </span>
              </label>

              <label className="reg-ed-field reg-ed-full">
                <span className="reg-ed-field-label">
                  Public page URL <i className="reg-req">*</i>
                </span>
                <span className="reg-input-box reg-url-box">
                  <span className="reg-prefix">earlystage.in/brands/</span>
                  <input
                    maxLength={50}
                    placeholder="your-brand"
                    value={form.slug}
                    onChange={(e) => {
                      setCustomSlug(true)
                      setField('slug', slugifyBrand(e.target.value))
                    }}
                  />
                  {form.slug && slugStatus.checked && (
                    <b className={`reg-row reg-avail ${slugStatus.available ? '' : 'bad'}`}>
                      {slugStatus.available ? (
                        <>
                          <CircleCheck size={15} /> Available
                        </>
                      ) : (
                        'Unavailable'
                      )}
                    </b>
                  )}
                </span>
              </label>

              <label className="reg-ed-field reg-ed-full">
                <span className="reg-ed-field-label">
                  Tagline <span className="reg-count">{form.bio.length} / 100</span>
                </span>
                <span className="reg-input-box">
                  <input
                    maxLength={100}
                    placeholder="What makes your brand different?"
                    value={form.bio}
                    onChange={(e) => setField('bio', e.target.value)}
                  />
                </span>
              </label>
            </div>
          </section>

          {/* 2. Story & founder */}
          <section className="reg-panel reg-ed-panel" id="ed-sec-1">
            <div className="reg-row reg-between reg-ed-head">
              <h3>Story &amp; founder</h3>
            </div>
            <div className="reg-ed-field-label">
              Brand story <i className="reg-req">*</i>
              <span className="reg-count">{form.story.length} / 1200</span>
            </div>
            <textarea
              className="reg-story-area"
              maxLength={1200}
              placeholder="How did you start? What are you building today?"
              value={form.story}
              onChange={(e) => setField('story', e.target.value)}
            />
            <div className="reg-row reg-ed-founder">
              <div className="reg-profile-pic">
                {form.portrait ? <img src={form.portrait} alt="" /> : <ImagePlus size={20} />}
              </div>
              <div style={{ flex: 1 }}>
                <strong style={{ display: 'block', fontSize: 15.5 }}>
                  {form.founder || 'Introduce your founder'}
                </strong>
                <span style={{ fontSize: 13.5, color: '#595f6b' }}>{form.role || 'Founder'}</span>
              </div>
              <button
                type="button"
                className="reg-btn reg-small"
                onClick={() =>
                  setItemModal({
                    kind: 'founder',
                    index: -1,
                    data: { name: form.founder, role: form.role, image: form.portrait },
                  })
                }
              >
                <Pencil size={14} /> {form.founder ? 'Edit' : 'Add'}
              </button>
            </div>
          </section>

          {/* 3. Business details */}
          <section className="reg-panel reg-ed-panel" id="ed-sec-2">
            <div className="reg-row reg-between reg-ed-head">
              <h3>Business details</h3>
            </div>
            <div className="reg-ed-fields">
              <label className="reg-ed-field">
                <span className="reg-ed-field-label">
                  Head office <i className="reg-req">*</i>
                </span>
                <span className="reg-input-box">
                  <MapPin size={16} />
                  <input
                    maxLength={65}
                    placeholder="City, state"
                    value={form.city}
                    onChange={(e) => setField('city', e.target.value)}
                  />
                </span>
              </label>

              <label className="reg-ed-field">
                <span className="reg-ed-field-label">Year founded</span>
                <span className="reg-input-box">
                  <CalendarDays size={16} />
                  <select value={form.year} onChange={(e) => setField('year', e.target.value)}>
                    <option value="">Choose…</option>
                    {YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </span>
              </label>

              <label className="reg-ed-field">
                <span className="reg-ed-field-label">Business model</span>
                <span className="reg-input-box">
                  <select value={form.model} onChange={(e) => setField('model', e.target.value)}>
                    <option value="">Choose…</option>
                    {BUSINESS_MODELS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </span>
              </label>

              <label className="reg-ed-field">
                <span className="reg-ed-field-label">Team size</span>
                <span className="reg-input-box">
                  <select value={form.team} onChange={(e) => setField('team', e.target.value)}>
                    <option value="">Choose…</option>
                    {TEAM_SIZES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </span>
              </label>

              <label className="reg-ed-field">
                <span className="reg-ed-field-label">Shipping coverage</span>
                <span className="reg-input-box">
                  <select value={form.shipping} onChange={(e) => setField('shipping', e.target.value)}>
                    <option value="">Choose…</option>
                    {SHIPPING_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </span>
              </label>

              <label className="reg-ed-field">
                <span className="reg-ed-field-label">Price range</span>
                <span className="reg-input-box">
                  <input
                    maxLength={40}
                    placeholder="₹499 – ₹1,599"
                    value={form.range}
                    onChange={(e) => setField('range', e.target.value)}
                  />
                </span>
              </label>
            </div>
          </section>

          {/* 4. Products & gallery */}
          <section className="reg-panel reg-ed-panel" id="ed-sec-3">
            <div className="reg-row reg-between reg-ed-head">
              <h3>Products &amp; gallery</h3>
              <button
                type="button"
                className="reg-plain reg-link"
                onClick={() =>
                  setItemModal({
                    kind: 'product',
                    index: -1,
                    data: { name: '', price: '', size: '', url: '', description: '', image: '' },
                  })
                }
              >
                <Plus size={17} /> Add product
              </button>
            </div>

            {form.products.length === 0 ? (
              <p style={{ fontSize: 14.5, color: '#595f6b', marginBottom: 16 }}>
                Add your first product with a photo, price and shopping link.
              </p>
            ) : (
              <div className="reg-ed-prod-grid" style={{ marginBottom: 20 }}>
                {form.products.map((p, i) => (
                  <div key={p.id || i}>
                    <div className="reg-ed-img">
                      {p.image && <img src={p.image} alt={p.name} />}
                      <button
                        type="button"
                        className="reg-ed-img-btn"
                        aria-label={`Edit ${p.name}`}
                        onClick={() => setItemModal({ kind: 'product', index: i, data: { ...p } })}
                      >
                        <Pencil size={13} />
                      </button>
                    </div>
                    <strong style={{ display: 'block', fontSize: 14, marginTop: 7 }}>{p.name}</strong>
                    <span style={{ fontSize: 13, color: '#595f6b' }}>{formatINR(p.price)}</span>
                  </div>
                ))}
              </div>
            )}

            <div
              className="reg-row reg-between"
              style={{ borderTop: '1px solid #e7e6de', paddingTop: 18, marginBottom: 12 }}
            >
              <strong style={{ fontSize: 15.5 }}>Behind the brand</strong>
              <span className="reg-count">{form.gallery.length} of 8 photos</span>
            </div>

            <div className="reg-ed-gal-grid">
              {form.gallery.map((g, i) => (
                <div key={i} className="reg-ed-img">
                  <img src={g.image} alt={g.title} />
                  <button
                    type="button"
                    className="reg-ed-img-btn"
                    aria-label={`Edit photo ${i + 1}`}
                    onClick={() => setItemModal({ kind: 'photo', index: i, data: { ...g } })}
                  >
                    <Pencil size={13} />
                  </button>
                </div>
              ))}
              {form.gallery.length < 8 && (
                <button
                  type="button"
                  className="reg-ed-upload"
                  onClick={() => setItemModal({ kind: 'photo', index: -1, data: { title: '', image: '' } })}
                >
                  <ImagePlus size={22} /> Add photo
                </button>
              )}
            </div>
          </section>

          {/* 5. Contact & social */}
          <section className="reg-panel reg-ed-panel" id="ed-sec-4">
            <div className="reg-row reg-between reg-ed-head">
              <h3>Contact &amp; social links</h3>
              <button
                type="button"
                className="reg-plain reg-link"
                onClick={() => setItemModal({ kind: 'link', index: -1, data: { label: '', url: '' } })}
              >
                <Plus size={17} /> Add link
              </button>
            </div>
            <div className="reg-ed-fields">
              <label className="reg-ed-field">
                <span className="reg-ed-field-label">Website</span>
                <span className="reg-input-box">
                  <Globe size={16} />
                  <input
                    maxLength={300}
                    placeholder="yourbrand.in"
                    value={form.website}
                    onChange={(e) => setField('website', e.target.value)}
                  />
                </span>
              </label>

              <label className="reg-ed-field">
                <span className="reg-ed-field-label">
                  Business email <i className="reg-req">*</i>
                </span>
                <span className="reg-input-box">
                  <Mail size={16} />
                  <input
                    type="email"
                    maxLength={180}
                    placeholder="hello@yourbrand.in"
                    value={form.email}
                    onChange={(e) => setField('email', e.target.value)}
                  />
                </span>
              </label>

              <label className="reg-ed-field">
                <span className="reg-ed-field-label">Instagram</span>
                <span className="reg-input-box">
                  <InstagramIcon size={16} />
                  <input
                    maxLength={120}
                    placeholder="@yourbrand"
                    value={form.instagram}
                    onChange={(e) => setField('instagram', e.target.value)}
                  />
                </span>
              </label>

              <label className="reg-ed-field">
                <span className="reg-ed-field-label">LinkedIn</span>
                <span className="reg-input-box">
                  <LinkedinIcon size={16} />
                  <input
                    maxLength={180}
                    placeholder="/company/yourbrand"
                    value={form.linkedin}
                    onChange={(e) => setField('linkedin', e.target.value)}
                  />
                </span>
              </label>
            </div>

            {form.links.map((l, i) => (
              <button
                key={i}
                type="button"
                className="reg-plain"
                style={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  padding: '12px 0',
                  borderTop: '1px solid #e7e6de',
                  marginTop: 12,
                }}
                onClick={() => setItemModal({ kind: 'link', index: i, data: { ...l } })}
              >
                <Link2 size={16} />
                <span>{l.label}</span>
                <Pencil size={14} style={{ marginLeft: 'auto' }} />
              </button>
            ))}

            <label className="reg-row reg-between reg-ed-toggle-row">
              <span>
                <strong style={{ display: 'block', fontSize: 15 }}>Open to partnerships</strong>
                <span style={{ fontSize: 13.5, color: '#595f6b' }}>
                  Accept retail, gifting and creator enquiries.
                </span>
              </span>
              <input
                type="checkbox"
                checked={form.partnerships}
                onChange={(e) => setField('partnerships', e.target.checked)}
              />
              <i className="reg-ed-toggle-pill" aria-hidden="true" />
            </label>
          </section>
        </div>

        {/* Right Sticky Aside */}
        <aside className="reg-ed-aside">
          <section className="reg-panel" style={{ padding: '18px 18px 14px' }}>
            <div className="reg-row reg-between" style={{ marginBottom: 14 }}>
              <h3 className="reg-row" style={{ fontSize: 18 }}>
                <span className="reg-live" /> Live preview
              </h3>
              <button
                type="button"
                className="reg-plain reg-link"
                style={{ fontSize: 14 }}
                onClick={() => setPreviewOpen(true)}
              >
                <ExternalLink size={15} /> Full
              </button>
            </div>
            <div className="reg-phone">
              <BrandCover brand={form} />
              <div className="reg-phone-body">
                <div className="reg-row reg-between reg-phone-top">
                  <BrandMark brand={form} size={62} />
                </div>
                <h2 className="reg-row">
                  <span>{form.name || 'Your brand'}</span>
                  {form.verified && <VerifiedBadge size={19} />}
                </h2>
                <p>{form.bio || 'Add a short tagline to introduce your brand.'}</p>
                <div style={{ fontSize: 12.5, color: '#606771', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {form.city && <span>{form.city}</span>}
                  {form.year && <span>· Founded {form.year}</span>}
                </div>
              </div>
            </div>
          </section>

          <section className="reg-panel reg-ed-panel">
            <div className="reg-row reg-between" style={{ marginBottom: 12 }}>
              <h3 style={{ fontSize: 18 }}>Page checklist</h3>
              <span
                className="reg-tag"
                style={{ background: '#e1f7eb', color: '#158859' }}
              >
                {doneCount} of 5
              </span>
            </div>
            <div className="reg-track" style={{ marginBottom: 12 }}>
              <i style={{ width: `${doneCount * 20}%`, background: '#17a56c' }} />
            </div>
            {CHECK_LABELS.map((label, i) => (
              <button
                key={label}
                type="button"
                className="reg-plain reg-check-item"
                onClick={() => {
                  const el = document.getElementById(`ed-sec-${i}`)
                  if (el) el.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                {flags[i] ? (
                  <CircleCheck size={18} color="#158859" />
                ) : (
                  <Circle size={18} color="#a0a5af" />
                )}
                <span>{label}</span>
                <ChevronRight size={15} style={{ marginLeft: 'auto', color: '#858995' }} />
              </button>
            ))}
          </section>

          <section className="reg-panel reg-ed-panel">
            <div className="reg-row" style={{ gap: 9, marginBottom: 8 }}>
              <ShieldCheck size={22} color="#158859" />
              <h3 style={{ fontSize: 18 }}>Brand verification</h3>
            </div>
            <p style={{ fontSize: 14, color: '#595f6b', marginBottom: 12 }}>
              {form.verified
                ? 'This brand is verified by the EarlyStage admin team.'
                : 'New pages publish as unverified. Admins can verify ownership after review.'}
            </p>
            <div
              className="reg-row"
              style={{
                background: '#f5f6f6',
                color: '#59626e',
                fontSize: 13,
                gap: 8,
                padding: '10px 12px',
                borderRadius: 9,
              }}
            >
              <LockKeyhole size={15} /> No private KYC documents collected here.
            </div>
          </section>

          <section className="reg-panel reg-ed-panel">
            <div className="reg-row reg-between" style={{ marginBottom: 8 }}>
              <h3 style={{ fontSize: 18 }}>Press kit</h3>
              <span style={{ fontSize: 12.5, color: '#757a84' }}>Optional</span>
            </div>
            <p style={{ fontSize: 14, color: '#595f6b', marginBottom: 12 }}>
              Share a public PDF press kit (max 5 MB) for journalists and partners.
            </p>
            {form.kit?.name && (
              <div className="reg-row reg-kit-file">
                <span className="reg-kit-icon">
                  <FileText size={20} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ display: 'block', fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {form.kit.name}
                  </strong>
                  <span style={{ fontSize: 12, color: '#6c717d' }}>
                    {form.kit.sample ? 'Sample press kit' : `${Math.ceil((form.kit.size || 0) / 1024)} KB`}
                  </span>
                </div>
                <button
                  type="button"
                  className="reg-plain"
                  aria-label="Remove press kit"
                  onClick={() => setField('kit', null)}
                >
                  <Trash2 size={17} color="#c43b31" />
                </button>
              </div>
            )}
            <button
              type="button"
              className="reg-plain reg-link"
              style={{ fontSize: 14 }}
              onClick={() => kitInputRef.current?.click()}
            >
              <Upload size={16} /> {form.kit ? 'Replace PDF' : 'Upload public PDF'}
            </button>
            <input
              ref={kitInputRef}
              type="file"
              hidden
              accept="application/pdf"
              onChange={(e) => {
                handleKitPick(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </section>

          <section className="reg-panel reg-ed-panel">
            <h3 style={{ fontSize: 18, marginBottom: 8 }}>Page settings</h3>
            {[
              ['listed', 'Show in Brand Registry', 'Let visitors find your page in search.'],
              ['enquiries', 'Allow enquiries', 'Show the Contact brand button.'],
              ['showReviews', 'Enable reviews', 'Allow logged-in visitors to leave reviews.'],
            ].map(([key, title, desc]) => (
              <label key={key} className="reg-row reg-between reg-ed-toggle-row">
                <span>
                  <strong style={{ display: 'block', fontSize: 14.5 }}>{title}</strong>
                  <span style={{ fontSize: 13, color: '#595f6b' }}>{desc}</span>
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(form[key])}
                  onChange={(e) => setField(key, e.target.checked)}
                />
                <i className="reg-ed-toggle-pill" aria-hidden="true" />
              </label>
            ))}
          </section>

          <section className="reg-panel reg-ed-panel">
            <h3 style={{ fontSize: 18, marginBottom: 6 }}>Share your page</h3>
            <p style={{ fontSize: 13.5, color: '#595f6b', marginBottom: 10 }}>
              Once published, anyone can visit your EarlyStage link.
            </p>
            <button
              type="button"
              className="reg-row reg-between reg-copyto"
              onClick={() => {
                if (!form.slug) return
                navigator.clipboard
                  .writeText(`${window.location.origin}/brands/${form.slug}`)
                  .then(() => showToast('Link copied!', 'success'))
                  .catch(() => {})
              }}
            >
              <span>earlystage.in/brands/{form.slug || 'your-brand'}</span>
              <Copy size={16} color="#215def" />
            </button>
          </section>
        </aside>
      </div>

      {/* Bottom Publish Bar */}
      <div className="reg-row reg-between reg-ed-publish-bar">
        <label className="reg-row" style={{ gap: 10, fontSize: 15, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={permission}
            onChange={(e) => setPermission(e.target.checked)}
            style={{ width: 19, height: 19, accentColor: '#215def' }}
          />
          I’m authorised to manage this brand and publish these details.
        </label>
        <div className="reg-row" style={{ gap: 12 }}>
          <button
            type="button"
            className="reg-btn"
            disabled={saving}
            onClick={() => persist(true)}
          >
            Save draft
          </button>
          <button
            type="button"
            className="reg-btn reg-primary"
            disabled={saving}
            onClick={() => persist(false)}
          >
            {saving ? 'Publishing...' : 'Publish page'} <ArrowUpRight size={19} />
          </button>
        </div>
      </div>

      {/* Item Editor Modal (founder / product / photo / link) */}
      {itemModal && (
        <EditorItemModal
          modal={itemModal}
          onClose={() => setItemModal(null)}
          onSave={(updated) => {
            const { kind, index } = itemModal
            if (kind === 'founder') {
              setForm((prev) => ({
                ...prev,
                founder: updated.name,
                role: updated.role,
                portrait: updated.image,
              }))
            } else {
              const listKey = kind === 'product' ? 'products' : kind === 'photo' ? 'gallery' : 'links'
              setForm((prev) => {
                const nextList = [...prev[listKey]]
                if (!updated) {
                  nextList.splice(index, 1)
                } else if (index < 0) {
                  nextList.push(updated)
                } else {
                  nextList[index] = updated
                }
                return { ...prev, [listKey]: nextList }
              })
            }
            setItemModal(null)
          }}
        />
      )}

      {/* Full Preview Modal */}
      {previewOpen && (
        <div className="reg-modal-backdrop" onClick={() => setPreviewOpen(false)}>
          <div className="reg-modal wide" onClick={(e) => e.stopPropagation()}>
            <div className="reg-modal-head">
              <h2>Preview · {form.name || 'Your brand'}</h2>
              <button
                type="button"
                className="reg-btn reg-round"
                style={{ width: 34, height: 34 }}
                onClick={() => setPreviewOpen(false)}
              >
                <X size={17} />
              </button>
            </div>
            <div className="reg-modal-body">
              <div className="es-reg">
                <BrandCover brand={form} />
                <div style={{ display: 'flex', gap: 18, alignItems: 'center', marginTop: -28, padding: '0 14px' }}>
                  <BrandMark brand={form} size={82} />
                  <div style={{ paddingTop: 28 }}>
                    <h2 style={{ fontSize: 26, fontWeight: 780 }}>{form.name || 'Your brand'}</h2>
                    <p style={{ color: '#595f6b' }}>{form.bio || 'Tagline appears here'}</p>
                  </div>
                </div>
                <p style={{ marginTop: 18, lineHeight: 1.55, color: '#464d57' }}>
                  {form.story || 'Your brand story will appear here.'}
                </p>
                {form.products.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginTop: 18 }}>
                    {form.products.map((p, i) => (
                      <div key={i} style={{ border: '1px solid #e7e6de', borderRadius: 12, padding: 10 }}>
                        {p.image && (
                          <img
                            src={p.image}
                            alt={p.name}
                            style={{ width: '100%', height: 110, objectFit: 'cover', borderRadius: 8, marginBottom: 8 }}
                          />
                        )}
                        <strong>{p.name}</strong>
                        <div style={{ fontSize: 13.5, color: '#595f6b' }}>{formatINR(p.price)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function EditorItemModal({ modal, onClose, onSave }) {
  const { kind, index, data: initial } = modal
  const [data, setData] = useState(initial)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)

  const title =
    kind === 'founder'
      ? 'Founder details'
      : `${index < 0 ? 'Add' : 'Edit'} ${kind}`

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const img = await compressImageToWebp(file)
      setData((prev) => ({ ...prev, image: img }))
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const submit = (e) => {
    e.preventDefault()
    if (uploading) return
    if (kind === 'link') {
      if (!data.label?.trim() || !safeBrandUrl(data.url)) {
        setError('Enter a link label and a valid website URL.')
        return
      }
      onSave({ label: data.label.trim(), url: data.url.trim() })
      return
    }
    if (kind === 'founder') {
      if (!data.name?.trim()) return setError('Founder name is required.')
      onSave({ name: data.name.trim(), role: (data.role || 'Founder').trim(), image: data.image || '' })
      return
    }
    if (kind === 'photo') {
      if (!data.image || !data.title?.trim()) return setError('Upload a photo and add a caption.')
      onSave({ image: data.image, title: data.title.trim() })
      return
    }
    const priceNum = Number(data.price)
    if (!data.name?.trim() || !Number.isFinite(priceNum) || priceNum < 0) {
      return setError('Product name and valid price are required.')
    }
    if (data.url && !safeBrandUrl(data.url)) {
      return setError('Use a valid shopping URL (https://…).')
    }
    onSave({
      id: data.id || `prod-${Date.now().toString(36)}`,
      name: data.name.trim(),
      price: priceNum,
      size: (data.size || '').trim(),
      url: (data.url || '').trim(),
      description: (data.description || '').trim(),
      image: data.image || '',
    })
  }

  return (
    <div className="reg-modal-backdrop" onClick={onClose}>
      <div className="reg-modal" onClick={(e) => e.stopPropagation()}>
        <div className="reg-modal-head">
          <h2>{title}</h2>
          <button
            type="button"
            className="reg-btn reg-round"
            style={{ width: 34, height: 34 }}
            onClick={onClose}
          >
            <X size={17} />
          </button>
        </div>
        <form className="reg-modal-body" onSubmit={submit}>
          {kind !== 'link' && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 14 }}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 10,
                  overflow: 'hidden',
                  background: '#ecf1fb',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                {data.image ? (
                  <img src={data.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <ImagePlus size={22} color="#607496" />
                )}
              </div>
              <label style={{ flex: 1, marginBottom: 0 }}>
                Photo (JPG, PNG, WebP)
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFile} />
              </label>
            </div>
          )}

          {kind === 'link' && (
            <>
              <label>
                Link label
                <input
                  required
                  maxLength={35}
                  value={data.label || ''}
                  onChange={(e) => setData((p) => ({ ...p, label: e.target.value }))}
                />
              </label>
              <label>
                URL
                <input
                  required
                  maxLength={300}
                  placeholder="https://…"
                  value={data.url || ''}
                  onChange={(e) => setData((p) => ({ ...p, url: e.target.value }))}
                />
              </label>
            </>
          )}

          {kind === 'founder' && (
            <>
              <label>
                Founder name
                <input
                  required
                  maxLength={70}
                  value={data.name || ''}
                  onChange={(e) => setData((p) => ({ ...p, name: e.target.value }))}
                />
              </label>
              <label>
                Role
                <input
                  required
                  maxLength={60}
                  value={data.role || ''}
                  onChange={(e) => setData((p) => ({ ...p, role: e.target.value }))}
                />
              </label>
            </>
          )}

          {kind === 'photo' && (
            <label>
              Photo caption
              <input
                required
                maxLength={68}
                value={data.title || ''}
                onChange={(e) => setData((p) => ({ ...p, title: e.target.value }))}
              />
            </label>
          )}

          {kind === 'product' && (
            <>
              <label>
                Product name
                <input
                  required
                  maxLength={70}
                  value={data.name || ''}
                  onChange={(e) => setData((p) => ({ ...p, name: e.target.value }))}
                />
              </label>
              <label>
                Price (₹)
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={data.price ?? ''}
                  onChange={(e) => setData((p) => ({ ...p, price: e.target.value }))}
                />
              </label>
              <label>
                Size or variant
                <input
                  maxLength={50}
                  value={data.size || ''}
                  onChange={(e) => setData((p) => ({ ...p, size: e.target.value }))}
                />
              </label>
              <label>
                Shopping link (optional)
                <input
                  maxLength={300}
                  placeholder="https://…"
                  value={data.url || ''}
                  onChange={(e) => setData((p) => ({ ...p, url: e.target.value }))}
                />
              </label>
              <label>
                Description
                <textarea
                  rows={3}
                  maxLength={400}
                  value={data.description || ''}
                  onChange={(e) => setData((p) => ({ ...p, description: e.target.value }))}
                />
              </label>
            </>
          )}

          {error && <p style={{ color: '#c43b31', fontSize: 13.5, marginTop: 6 }}>{error}</p>}

          <div className="reg-modal-actions">
            {index >= 0 && kind !== 'founder' && (
              <button
                type="button"
                className="reg-btn reg-danger"
                style={{ marginRight: 'auto' }}
                onClick={() => onSave(null)}
              >
                Remove
              </button>
            )}
            <button type="button" className="reg-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="reg-btn reg-primary" disabled={uploading}>
              {uploading ? 'Uploading…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
