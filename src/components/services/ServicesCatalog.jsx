import { ArrowRight, CheckCircle2, Heart, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useServices } from '../../hooks/useServices'
import { SERVICE_CATEGORIES, SERVICE_TIMELINES } from '../../utils/servicesConstants'

export function ServicesCatalog({
  embedded = false,
  externalEnquiryTopic = null,
  onClearExternalEnquiry,
}) {
  const { user } = useAuth()
  const { services, savedSlugs, isServiceSaved, toggleSaveService, submitEnquiry } =
    useServices()

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('recommended')
  const [savedOnly, setSavedOnly] = useState(false)
  const [activeService, setActiveService] = useState(null)

  const [enquiryOpen, setEnquiryOpen] = useState(false)
  const [enquiryTopic, setEnquiryTopic] = useState('general')
  const [form, setForm] = useState({
    name: '',
    email: '',
    businessName: '',
    timeline: SERVICE_TIMELINES[1],
    message: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [submittedEnquiry, setSubmittedEnquiry] = useState(null)

  const effectiveEnquiryOpen = enquiryOpen || Boolean(externalEnquiryTopic)
  const effectiveTopic = externalEnquiryTopic || enquiryTopic

  const filtered = useMemo(() => {
    const terms = query
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .split(' ')
      .filter(Boolean)

    let list = services.filter((item) => {
      if (savedOnly && !savedSlugs.includes(item.slug)) return false
      if (category !== 'all' && item.category !== category) return false
      if (!terms.length) return true
      const hay = `${item.title} ${item.keywords || ''} ${item.category} ${item.description}`.toLowerCase()
      return terms.every((t) => hay.includes(t))
    })

    if (sort === 'asc') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title, 'en'))
    } else if (sort === 'desc') {
      list = [...list].sort((a, b) => b.title.localeCompare(a.title, 'en'))
    }
    return list
  }, [services, savedOnly, savedSlugs, category, query, sort])

  const openEnquiry = (slug = 'general') => {
    setFormError('')
    setSubmittedEnquiry(null)
    setEnquiryTopic(slug)
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      businessName: '',
      timeline: SERVICE_TIMELINES[1],
      message: '',
    })
    setEnquiryOpen(true)
  }

  const closeEnquiry = () => {
    setEnquiryOpen(false)
    setSubmittedEnquiry(null)
    setFormError('')
    onClearExternalEnquiry?.()
  }

  const handleEnquirySubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    const name = (form.name || user?.name || '').trim()
    const email = (form.email || user?.email || '').trim()
    if (name.length < 2) {
      setFormError('Please enter your full name.')
      return
    }
    if (!email.includes('@')) {
      setFormError('Please enter a valid email address.')
      return
    }
    if (form.message.trim().length < 10) {
      setFormError('Please share at least 10 characters about what you need.')
      return
    }

    setSubmitting(true)
    try {
      const created = await submitEnquiry({
        serviceSlug: effectiveTopic,
        name,
        email,
        businessName: form.businessName.trim(),
        timeline: form.timeline,
        message: form.message.trim(),
      })
      setSubmittedEnquiry(created)
    } catch (err) {
      setFormError(err.response?.data?.error || 'Could not submit request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const resetFilters = () => {
    setSavedOnly(false)
    setCategory('all')
    setQuery('')
    setSort('recommended')
  }

  const portalRequestsPath =
    user?.role === 'brand'
      ? '/brand/service-requests'
      : user?.role === 'customer'
        ? '/customer/service-requests'
        : user?.role === 'admin'
          ? '/admin/services'
          : '/login'

  return (
    <section
      className={embedded ? '' : 'svc-directory'}
      id="services"
      aria-labelledby="catalog-title"
    >
      <div className="svc-toolbar">
        <div className="svc-section-title">
          <span className="live-dot" aria-hidden="true" />
          <h2 id="catalog-title">{savedOnly ? 'Saved services' : 'Our services'}</h2>
          <button
            type="button"
            className="topic-chip"
            aria-pressed={savedOnly}
            onClick={() => setSavedOnly((v) => !v)}
            style={{ height: 32, fontSize: 12.5, padding: '0 12px' }}
          >
            <Heart
              size={13}
              fill={savedOnly ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
            Saved ({savedSlugs.length})
          </button>
        </div>

        <div className="svc-tools">
          <div className="search-box">
            <Search size={16} className="search-box-icon" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search services"
              placeholder="Search services"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="search-clear-btn"
                aria-label="Clear search"
                onClick={() => setQuery('')}
              >
                <X size={13} />
              </button>
            )}
          </div>

          <select
            aria-label="Sort services"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={{ borderRadius: 99, height: 42, padding: '0 16px', fontSize: 14, fontWeight: 550 }}
          >
            <option value="recommended">Recommended</option>
            <option value="asc">Name A–Z</option>
            <option value="desc">Name Z–A</option>
          </select>
        </div>
      </div>

      <div className="svc-chips" role="group" aria-label="Filter by category">
        {SERVICE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className="topic-chip"
            aria-pressed={category === cat.id}
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3>{savedOnly && savedSlugs.length === 0 ? 'No saved services yet' : 'No services found'}</h3>
          <p>
            {savedOnly && savedSlugs.length === 0
              ? 'Tap the heart on any service card to save it here.'
              : 'Try a different search or clear your filters.'}
          </p>
          <button type="button" className="btn btn-sm" onClick={resetFilters}>
            Show all services
          </button>
        </div>
      ) : (
        <div className="svc-grid">
          {filtered.map((svc) => {
            const saved = isServiceSaved(svc.slug)
            return (
              <article key={svc.slug} className="svc-card">
                <div className="svc-art">
                  <img src={svc.image} alt="" loading="lazy" decoding="async" />
                  <button
                    type="button"
                    className="save-btn"
                    aria-pressed={saved}
                    aria-label={`${saved ? 'Unsave' : 'Save'} ${svc.title}`}
                    onClick={() => toggleSaveService(svc.slug)}
                  >
                    <Heart size={18} strokeWidth={2} />
                  </button>
                </div>
                <div className="svc-card-body">
                  <h3>{svc.title}</h3>
                  <p>{svc.description}</p>
                  <button
                    type="button"
                    className="svc-view-btn"
                    onClick={() => setActiveService(svc)}
                  >
                    View details
                    <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Service Detail Modal */}
      {activeService && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="svc-modal-title"
          onClick={() => setActiveService(null)}
        >
          <div className="svc-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="svc-modal-close"
              aria-label="Close details"
              onClick={() => setActiveService(null)}
            >
              <X size={18} />
            </button>
            <img src={activeService.image} alt="" className="svc-modal-img" />
            <div className="svc-modal-body">
              <h2 id="svc-modal-title">{activeService.title}</h2>
              <p>{activeService.description}</p>

              <h3>What’s included</h3>
              <ul className="svc-checklist">
                {(activeService.included || []).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>

              {activeService.officialNote && (
                <p className="svc-official">
                  {activeService.officialNote}
                  {activeService.officialLink && (
                    <a
                      href={activeService.officialLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {activeService.officialLinkLabel || 'Official portal'}
                    </a>
                  )}
                </p>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
                <button
                  type="button"
                  className="btn"
                  style={{ flex: 1 }}
                  onClick={() => {
                    const slug = activeService.slug
                    setActiveService(null)
                    openEnquiry(slug)
                  }}
                >
                  Request a quote
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  aria-pressed={isServiceSaved(activeService.slug)}
                  onClick={() => toggleSaveService(activeService.slug)}
                >
                  <Heart
                    size={16}
                    fill={isServiceSaved(activeService.slug) ? 'var(--red)' : 'none'}
                    color={isServiceSaved(activeService.slug) ? 'var(--red)' : 'currentColor'}
                    aria-hidden="true"
                  />
                  {isServiceSaved(activeService.slug) ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Request a Quote / Talk to an Expert Modal (Persisted in MongoDB!) */}
      {effectiveEnquiryOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="svc-enq-title"
          onClick={closeEnquiry}
        >
          <div className="svc-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="svc-modal-close"
              aria-label="Close enquiry"
              onClick={closeEnquiry}
            >
              <X size={18} />
            </button>

            <div className="svc-modal-body">
              {submittedEnquiry ? (
                <div style={{ textAlign: 'center', padding: '14px 0', display: 'grid', gap: 12, justifyItems: 'center' }}>
                  <div className="empty-icon" style={{ background: 'var(--green-soft)', color: 'var(--green)' }}>
                    <CheckCircle2 size={28} />
                  </div>
                  <h2>Request submitted!</h2>
                  <p style={{ maxWidth: '40ch' }}>
                    Your enquiry for <strong>{submittedEnquiry.serviceTitle}</strong>{' '}
                    has been saved in MongoDB. Our team will review it and share
                    a quote and timeline.
                  </p>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
                    {user && (
                      <Link to={portalRequestsPath} className="btn btn-sm" onClick={closeEnquiry}>
                        Track in my portal
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    )}
                    <button type="button" className="btn btn-secondary btn-sm" onClick={closeEnquiry}>
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} style={{ display: 'grid', gap: 14 }}>
                  <div>
                    <h2 id="svc-enq-title">
                      {effectiveTopic === 'general'
                        ? 'Talk to an expert'
                        : effectiveTopic === 'launch'
                          ? 'Launch your brand'
                          : 'Request a quote'}
                    </h2>
                    <p style={{ fontSize: 14, marginTop: 4 }}>
                      {user
                        ? `Requesting as ${user.name} (${user.role} account) — tracked live in your portal.`
                        : 'Available for Brands, Customers & aspiring founders.'}
                    </p>
                  </div>

                  <div className="field-group">
                    <label htmlFor="svc-choice">Service</label>
                    <select
                      id="svc-choice"
                      value={effectiveTopic}
                      onChange={(e) => {
                        setEnquiryTopic(e.target.value)
                        onClearExternalEnquiry?.()
                      }}
                    >
                      <option value="general">Help me choose a service</option>
                      <option value="launch">Launch my brand</option>
                      {services.map((s) => (
                        <option key={s.slug} value={s.slug}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="field-group">
                      <label htmlFor="svc-name">Your name *</label>
                      <input
                        id="svc-name"
                        type="text"
                        required
                        maxLength={80}
                        placeholder="Full name"
                        value={form.name || user?.name || ''}
                        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      />
                    </div>
                    <div className="field-group">
                      <label htmlFor="svc-email">Email *</label>
                      <input
                        id="svc-email"
                        type="email"
                        required
                        maxLength={254}
                        placeholder="you@domain.com"
                        value={form.email || user?.email || ''}
                        onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="field-group">
                      <label htmlFor="svc-biz">Brand / idea name</label>
                      <input
                        id="svc-biz"
                        type="text"
                        maxLength={100}
                        placeholder="Optional"
                        value={form.businessName}
                        onChange={(e) => setForm((p) => ({ ...p, businessName: e.target.value }))}
                      />
                    </div>
                    <div className="field-group">
                      <label htmlFor="svc-timeline">Timeline</label>
                      <select
                        id="svc-timeline"
                        value={form.timeline}
                        onChange={(e) => setForm((p) => ({ ...p, timeline: e.target.value }))}
                      >
                        {SERVICE_TIMELINES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="field-group">
                    <label htmlFor="svc-message">What do you need? *</label>
                    <textarea
                      id="svc-message"
                      rows={4}
                      required
                      minLength={10}
                      maxLength={800}
                      placeholder="Tell us about your business, goals, and timeline."
                      value={form.message}
                      onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    />
                  </div>

                  {formError && <div className="auth-alert">{formError}</div>}

                  <button type="submit" className="btn btn-lg" disabled={submitting} style={{ width: '100%' }}>
                    {submitting ? 'Submitting…' : 'Submit service request'}
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
