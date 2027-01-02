import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Crown,
  Flame,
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
import { filterAndSortDrops, formatClockCountdown } from '../utils/helpers'

export function DiscoverPage() {
  const { activeDrops, catalogue, applications, currentStandings, windowInfo, now } = useMarketplace()
  const { services } = useServices()
  const { site, auctionRules } = useSiteConfig()
  const [viewMode, setViewMode] = useState('today') // 'today' | 'next'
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

  const countdown = formatClockCountdown(now, auctionRules)
  const slotsLimit = Number(auctionRules?.slots) || 20

  // Next 20 contenders mapped from today's auction standings (sorted highest bid first)
  const nextTwentyDrops = useMemo(() => {
    const byId = new Map()
    for (const item of [...activeDrops, ...catalogue, ...applications]) {
      byId.set(String(item.id), item)
    }
    const seenBrands = new Set()
    const out = []
    for (const st of currentStandings || []) {
      const bKey = String(st.brandKey || st.brand || '').toLowerCase()
      if (!bKey || seenBrands.has(bKey)) continue
      seenBrands.add(bKey)
      const matched = st.id ? byId.get(String(st.id)) : null
      if (matched) {
        out.push({
          ...matched,
          bidAmount: Number(st.amount) || matched.winningBid || 0,
        })
      } else {
        out.push({
          id: st.bidId || st.id || bKey,
          brand: st.brand,
          title: 'Tomorrow’s ranked showcase contender',
          city: '',
          category: CATEGORIES[1],
          price: 0,
          days: 60,
          photo: '',
          bidAmount: Number(st.amount) || 0,
        })
      }
      if (out.length >= slotsLimit) break
    }
    return out
  }, [currentStandings, activeDrops, catalogue, applications, slotsLimit])

  const baseList = viewMode === 'next' ? nextTwentyDrops : activeDrops

  const categoryCounts = useMemo(() => {
    const counts = { [CATEGORIES[0]]: baseList.length }
    for (const p of baseList) {
      counts[p.category] = (counts[p.category] || 0) + 1
    }
    return counts
  }, [baseList])

  const filtered = useMemo(() => {
    if (viewMode === 'next') {
      const q = query.trim().toLowerCase()
      return nextTwentyDrops.filter((p) => {
        if (category !== CATEGORIES[0] && p.category !== category) return false
        if (!q) return true
        return `${p.brand} ${p.title} ${p.city} ${p.category}`.toLowerCase().includes(q)
      })
    }
    return filterAndSortDrops(activeDrops, { query, category, sort })
  }, [viewMode, nextTwentyDrops, activeDrops, query, category, sort])

  const showPodium =
    !query.trim() &&
    category === CATEGORIES[0] &&
    (viewMode === 'next' || sort === 'Newest') &&
    filtered.length > 0

  // Guaranteed unique 1st (Gold), 2nd (Silver), 3rd (Bronze) — rest render cleanly without crowns
  const king = showPodium ? filtered[0] : null
  const runners = showPodium ? filtered.slice(1, 3) : []
  const restDrops = showPodium ? filtered.slice(3) : filtered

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
              {viewMode === 'next' ? 'Next 20 lineup' : 'Today’s drops'}
            </h2>
            <span className="slots-badge">
              <Crown size={12} strokeWidth={2.4} aria-hidden="true" />
              {slotsLimit} ranked slots
            </span>
          </div>

          {/* Today's 20 / Next 20 Toggle */}
          <div className="drops-view-toggle" role="tablist" aria-label="Switch between Today's 20 and Next 20 brands">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'today'}
              className={viewMode === 'today' ? 'active' : ''}
              onClick={() => setViewMode('today')}
            >
              Today’s 20
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'next'}
              className={viewMode === 'next' ? 'active' : ''}
              onClick={() => setViewMode('next')}
            >
              Next 20
              <span className={`toggle-status-dot ${windowInfo.open ? 'live' : ''}`} aria-hidden="true" />
            </button>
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
          {viewMode === 'next' && windowInfo.open ? (
            <section className="next-bidding-card" aria-label="Bidding in progress">
              <span className="next-bidding-pill">
                <Flame size={14} aria-hidden="true" />
                Live Auction In Progress
              </span>
              <h3>Brands are bidding right now!</h3>
              <p>
                Abhi brands next day ke top {slotsLimit} showcase slots ke liye live bid kar rahe hain.
                Bidding over hone ke turant baad yahan next day ki <strong>Top {slotsLimit} brands</strong>{' '}
                Gold, Silver aur Bronze crown ke saath show hone lagengi.
              </p>
              <div className="next-bidding-meta">
                <span>
                  <Clock size={15} aria-hidden="true" />
                  Bidding closes in <strong>{countdown.digits}</strong>
                </span>
                <span>
                  <strong>{currentStandings.length}</strong> brand{currentStandings.length === 1 ? '' : 's'} actively bidding
                </span>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-sm" onClick={() => setViewMode('today')}>
                  View Today’s 20
                </button>
                <Link to="/brand/auction" className="btn btn-secondary btn-sm">
                  Open Brand Auction
                </Link>
              </div>
            </section>
          ) : !filtered.length ? (
            <EmptyState
              icon={Sparkles}
              title={viewMode === 'next' ? 'Next day lineup is being finalized.' : 'No brands here yet.'}
              description={
                viewMode === 'next'
                  ? 'No auction bids recorded for the upcoming showcase yet. Check back soon or explore today’s live drops!'
                  : 'Try a different keyword, city, or category to explore all live EarlyStage drops.'
              }
              action={
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => (viewMode === 'next' ? setViewMode('today') : clearFilters())}
                >
                  See Today’s 20
                </button>
              }
            />
          ) : (
            <>
              {showPodium && king && (
                <div className="podium">
                  <div className="podium-king">
                    <DropCard product={king} podium displayRank={1} />
                  </div>
                  {runners.length > 0 && (
                    <div className="podium-runners">
                      {runners.map((p, idx) => (
                        <DropCard key={p.id} product={p} podium displayRank={idx + 2} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {restDrops.length > 0 && (
                <div className="drop-grid">
                  {restDrops.map((p, idx) => (
                    <DropCard
                      key={p.id}
                      product={p}
                      podium={false}
                      displayRank={showPodium ? idx + 4 : null}
                    />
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
