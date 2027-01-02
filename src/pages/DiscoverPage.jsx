import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  Crown,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DropCard } from '../components/common/DropCard'
import { EmptyState } from '../components/common/EmptyState'
import { useMarketplace } from '../hooks/useMarketplace'
import { useServices } from '../hooks/useServices'
import { useSiteConfig } from '../context/siteConfigStore'
import { CATEGORIES, SORT_OPTIONS, TOPIC_LABELS } from '../utils/constants'
import { filterAndSortDrops } from '../utils/helpers'

export function DiscoverPage() {
  const { activeDrops } = useMarketplace()
  const { services } = useServices()
  const { site, auctionRules } = useSiteConfig()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [sort, setSort] = useState(SORT_OPTIONS[0])
  const [sortOpen, setSortOpen] = useState(false)
  const searchRef = useRef(null)
  const sortRef = useRef(null)

  useEffect(() => {
    if (!sortOpen) return undefined
    const onPointerDown = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setSortOpen(false)
      }
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSortOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [sortOpen])

  // Keyboard shortcut: "/" focuses search
  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const categoryCounts = useMemo(() => {
    const counts = { [CATEGORIES[0]]: activeDrops.length }
    for (const p of activeDrops) {
      counts[p.category] = (counts[p.category] || 0) + 1
    }
    return counts
  }, [activeDrops])

  const filtered = useMemo(
    () => filterAndSortDrops(activeDrops, { query, category, sort }),
    [activeDrops, query, category, sort]
  )

  const showPodium =
    !query.trim() &&
    category === CATEGORIES[0] &&
    sort === 'Newest' &&
    filtered.length > 0 &&
    filtered[0].rank === 1

  const podiumLeaders = showPodium
    ? filtered.filter((p) => p.batch === filtered[0].batch && p.rank <= 3)
    : []
  const king = podiumLeaders[0]
  const runners = podiumLeaders.slice(1)
  const restDrops = showPodium
    ? filtered.filter((p) => !podiumLeaders.includes(p))
    : filtered

  const clearFilters = () => {
    setQuery('')
    setCategory(CATEGORIES[0])
    setSort(SORT_OPTIONS[0])
  }

  return (
    <div className="anim-in">
      {/* Hero — faithful to original EarlyStage.in composition */}
      <section className="hero">
        <div className="hero-copy">
          <a href="#launches" className="auction-pill">
            <span className="live-dot" aria-hidden="true" />
            <span>{site?.eyebrow || 'Daily showcase'}</span>
            <span className="auction-pill-divider" aria-hidden="true" />
            <span className="auction-pill-meta">
              {auctionRules?.slots || 20} emerging brands every day
            </span>
            <ArrowRight size={14} aria-hidden="true" />
          </a>

          {site?.title && site.title !== '20 brands a day. 60 days to shop.' ? (
            <h1>{site.title}</h1>
          ) : (
            <h1>
              20 brands a day.
              <br />
              <em>
                60 days to shop<span className="hero-dot">.</span>
              </em>
            </h1>
          )}

          <p className="hero-lead">
            {site?.body || 'Discover India’s newest brands before they’re gone.'}
          </p>

          <div className="hero-actions">
            <a href="#launches" className="btn btn-lg">
              {site?.cta || 'Shop the drops'}
              <ArrowDown size={17} strokeWidth={2.4} aria-hidden="true" />
            </a>
            <Link to="/how" className="text-link">
              How it works
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <img
            src={site?.hero || '/hero.webp'}
            width="1536"
            height="1024"
            fetchPriority="high"
            alt="Headphones, snacks and skincare popping out of a blue box"
          />
        </div>
      </section>

      {/* Discovery Section — directly below hero so King podium sits prominent */}
      <section id="launches" className="launches-section">
        <div className="toolbar">
          <div className="toolbar-heading">
            <h2>
              <span className="live-dot" aria-hidden="true" />
              Today’s drops
            </h2>
            <span className="slots-badge">
              <Crown size={12} strokeWidth={2.4} aria-hidden="true" />
              20 ranked slots
            </span>
            <span className="badge badge-neutral">Demo</span>
          </div>

          <div className="search-box">
            <Search size={16} className="search-box-icon" aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              aria-label="Search drops by brand, product, city, or category"
              placeholder="Search drops"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query ? (
              <button
                type="button"
                className="search-clear-btn"
                aria-label="Clear search"
                onClick={() => setQuery('')}
              >
                <X size={13} />
              </button>
            ) : (
              <span className="search-kbd" aria-hidden="true">/</span>
            )}
          </div>

          <div className="sort-dropdown" ref={sortRef}>
            <button
              type="button"
              className="sort-trigger"
              aria-haspopup="listbox"
              aria-expanded={sortOpen}
              aria-label={`Sort drops: ${sort}`}
              onClick={() => setSortOpen((v) => !v)}
            >
              <span>{sort}</span>
              <ChevronDown
                size={15}
                style={{
                  color: 'currentColor',
                  opacity: 0.7,
                  transform: sortOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 150ms ease',
                }}
                aria-hidden="true"
              />
            </button>
            {sortOpen && (
              <div className="sort-menu" role="listbox" aria-label="Sort options">
                {SORT_OPTIONS.map((opt) => {
                  const selected = opt === sort
                  return (
                    <button
                      key={opt}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      className="sort-option"
                      onClick={() => {
                        setSort(opt)
                        setSortOpen(false)
                      }}
                    >
                      <span>{opt}</span>
                      {selected && <Check size={14} aria-hidden="true" />}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        <div className="topics-row" role="group" aria-label="Filter by category">
          {TOPIC_LABELS.map((label, idx) => {
            const catValue = CATEGORIES[idx]
            const active = category === catValue
            const count = categoryCounts[catValue] || 0
            return (
              <button
                key={catValue}
                type="button"
                className="topic-chip"
                aria-pressed={active}
                onClick={() => setCategory(catValue)}
              >
                <span>{label}</span>
                <span className="topic-count">{count}</span>
              </button>
            )
          })}
        </div>

        {(query.trim() || category !== CATEGORIES[0] || sort !== SORT_OPTIONS[0]) && (
          <div className="results-meta" aria-live="polite">
            <span>
              Showing <strong>{filtered.length}</strong>{' '}
              {filtered.length === 1 ? 'brand' : 'brands'}
              {category !== CATEGORIES[0] ? ` in ${category}` : ''}
              {query.trim() ? ` matching “${query.trim()}”` : ''}
            </span>
            <button
              type="button"
              className="text-link"
              style={{ border: 'none', background: 'none', padding: 0 }}
              onClick={clearFilters}
            >
              Reset filters
            </button>
          </div>
        )}

        <div className="drops-wrapper" aria-live="polite">
          {!filtered.length ? (
            <EmptyState
              icon={Sparkles}
              title="No brands here yet."
              description="Try a different keyword, city, or category to explore all live EarlyStage drops."
              action={
                <button type="button" className="btn btn-sm" onClick={clearFilters}>
                  See all drops
                </button>
              }
            />
          ) : (
            <>
              {showPodium && king && (
                <div className="podium">
                  <div className="podium-king">
                    <DropCard product={king} podium />
                  </div>
                  {runners.length > 0 && (
                    <div className="podium-runners">
                      {runners.map((p) => (
                        <DropCard key={p.id} product={p} podium />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {restDrops.length > 0 && (
                <div className="drop-grid">
                  {restDrops.map((p) => (
                    <DropCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Services Preview Band on Landing Page */}
      <section className="svc-teaser" aria-label="EarlyStage services">
        <div>
          <span className="kicker" style={{ color: '#7a580e', marginBottom: 8 }}>
            For Brands &amp; Aspiring Founders
          </span>
          <h2>Start your business. Build your brand.</h2>
          <p style={{ marginTop: 8, color: '#534a31', fontSize: 15.5, maxWidth: '46ch' }}>
            From company, GST &amp; trademark registration to websites, apps,
            and e-commerce setup — managed directly inside the Brand Portal for
            founders.
          </p>
          <div className="svc-teaser-pills">
            {['Web & apps', 'Automation', 'GST & MSME', 'Trademark', 'Branding', 'E-commerce'].map((t) => (
              <span key={t} className="svc-teaser-pill">{t}</span>
            ))}
          </div>
          <Link to="/services" className="btn">
            Explore all services
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="svc-teaser-grid">
          {services.slice(0, 6).map((svc) => (
            <Link key={svc.slug} to="/services" className="svc-teaser-mini">
              <img src={svc.image} alt="" loading="lazy" />
              <span>{svc.title}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
