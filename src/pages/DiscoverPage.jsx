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
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DropCard } from '../components/common/DropCard'
import { EmptyState } from '../components/common/EmptyState'
import { FireworksOverlay } from '../components/common/FireworksOverlay'
import { useSiteConfig } from '../context/siteConfigStore'
import { useMarketplace } from '../hooks/useMarketplace'
import { useServices } from '../hooks/useServices'
import { CATEGORIES, HOUR_MS, SORT_OPTIONS, TOPIC_LABELS } from '../utils/constants'
import { filterAndSortDrops } from '../utils/helpers'

const MAX_SLOTS = 20
const REVEAL_START_MS_FROM_DAY = 17 * HOUR_MS // 5:00:00 PM IST
const REVEAL_END_MS_FROM_DAY = 17 * HOUR_MS + 60_000 // 5:01:00 PM IST

function formatHMS(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000))
  return [
    Math.floor(sec / 3600),
    Math.floor(sec / 60) % 60,
    sec % 60,
  ]
    .map((v) => String(v).padStart(2, '0'))
    .join(':')
}

export function DiscoverPage() {
  const { activeDrops, catalogue, applications, currentStandings, windowInfo, now } = useMarketplace()
  const { services } = useServices()
  const { site, auctionRules } = useSiteConfig()
  const [viewMode, setViewMode] = useState('today') // 'today' | 'next'
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [sort, setSort] = useState(SORT_OPTIONS[0])
  const [sortOpen, setSortOpen] = useState(false)
  const [fireworksActive, setFireworksActive] = useState(false)
  const [revealReplayKey, setRevealReplayKey] = useState(0)
  const prevPhaseRef = useRef('')
  const celebratedDayRef = useRef(null)
  const searchRef = useRef(null)
  const sortRef = useRef(null)

  const slotsLimit = Math.min(MAX_SLOTS, Number(auctionRules?.slots) || MAX_SLOTS)

  // Reveal state machine tied strictly to 5:00 PM -> 5:01 PM IST
  const revealStartAt = windowInfo.day + REVEAL_START_MS_FROM_DAY
  const revealEndAt = windowInfo.day + REVEAL_END_MS_FROM_DAY
  const revealPhase =
    now < revealStartAt
      ? 'locked'
      : now < revealEndAt
        ? 'countdown'
        : 'revealed'
  const msToFivePm = Math.max(0, revealStartAt - now)
  const msLeftInCountdown = Math.max(0, revealEndAt - now)
  const countdownSec = Math.max(0, Math.ceil(msLeftInCountdown / 1000))
  const countdownProgress = Math.min(100, Math.max(0, ((60_000 - msLeftInCountdown) / 60_000) * 100))

  const triggerFireworks = useCallback(() => {
    setFireworksActive(true)
    setRevealReplayKey((k) => k + 1)
  }, [])

  // Fire 15-second celebration automatically once when crossing into 'revealed' OR first opening Next 20 after 5:01 PM
  useEffect(() => {
    const prev = prevPhaseRef.current
    prevPhaseRef.current = revealPhase
    if (viewMode !== 'next') return
    if (revealPhase === 'revealed' && (prev === 'countdown' || celebratedDayRef.current !== windowInfo.day)) {
      celebratedDayRef.current = windowInfo.day
      const t = window.setTimeout(triggerFireworks, 0)
      return () => window.clearTimeout(t)
    }
    return undefined
  }, [revealPhase, viewMode, windowInfo.day, triggerFireworks])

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

  // Strictly cap Today's 20 to EXACTLY 20 distinct brands (sorted by rank)
  const todayTwenty = useMemo(() => {
    const sorted = [...activeDrops].sort(
      (a, b) => (a.rank || 999) - (b.rank || 999) || (b.expires || 0) - (a.expires || 0)
    )
    const seen = new Set()
    const out = []
    for (const item of sorted) {
      const key = String(item.brand || item.id).trim().toLowerCase()
      if (!key || seen.has(key)) continue
      seen.add(key)
      out.push(item)
      if (out.length >= slotsLimit) break
    }
    return out
  }, [activeDrops, slotsLimit])

  const todayBrandKeys = useMemo(
    () => new Set(todayTwenty.map((p) => String(p.brand || '').trim().toLowerCase())),
    [todayTwenty]
  )

  // Strictly cap Next 20 to EXACTLY 20 distinct brands NOT in Today's 20
  const nextTwentyDrops = useMemo(() => {
    const byId = new Map()
    for (const item of [...catalogue, ...applications, ...activeDrops]) {
      byId.set(String(item.id), item)
    }
    const seen = new Set()
    const out = []
    for (const st of currentStandings || []) {
      const bKey = String(st.brandKey || st.brand || '').trim().toLowerCase()
      if (!bKey || seen.has(bKey) || todayBrandKeys.has(bKey)) continue
      seen.add(bKey)
      const matched = st.id ? byId.get(String(st.id)) : null
      out.push({
        ...(matched || {}),
        id: String(matched?.id || st.id || st.bidId || bKey),
        brand: st.brand || matched?.brand || 'Brand',
        title: st.title || matched?.title || 'Tomorrow’s ranked showcase drop',
        city: st.city || matched?.city || '',
        category: st.category || matched?.category || CATEGORIES[1],
        price: Number(st.price || matched?.price || 0),
        photo: st.photo || matched?.photo || '',
        pitch: st.pitch || matched?.pitch || '',
        days: 60,
        bidAmount: Number(st.amount) || 0,
        archive: false,
      })
      if (out.length >= slotsLimit) break
    }
    return out
  }, [currentStandings, catalogue, applications, activeDrops, todayBrandKeys, slotsLimit])

  const baseList = viewMode === 'next' ? nextTwentyDrops : todayTwenty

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
      return nextTwentyDrops
        .filter((p) => {
          if (category !== CATEGORIES[0] && p.category !== category) return false
          if (!q) return true
          return `${p.brand} ${p.title} ${p.city} ${p.category}`.toLowerCase().includes(q)
        })
        .slice(0, slotsLimit)
    }
    return filterAndSortDrops(todayTwenty, { query, category, sort }).slice(0, slotsLimit)
  }, [viewMode, nextTwentyDrops, todayTwenty, query, category, sort, slotsLimit])

  const showPodium =
    !query.trim() &&
    category === CATEGORIES[0] &&
    (viewMode === 'next' || sort === 'Newest') &&
    filtered.length > 0

  // Guaranteed unique #1 (Gold), #2 (Silver), #3 (Bronze) — rest #4..#20 render cleanly without crowns
  const king = showPodium ? filtered[0] : null
  const runners = showPodium ? filtered.slice(1, 3) : []
  const restDrops = showPodium ? filtered.slice(3, slotsLimit) : filtered

  const clearFilters = () => {
    setQuery('')
    setCategory(CATEGORIES[0])
    setSort(SORT_OPTIONS[0])
  }

  return (
    <div className="anim-in">
      <FireworksOverlay
        active={fireworksActive}
        durationMs={15000}
        onFinish={() => setFireworksActive(false)}
      />

      {/* Hero */}
      <section className="hero">
        <div className="hero-copy">
          <a href="#launches" className="auction-pill">
            <span className="live-dot" aria-hidden="true" />
            <span>{site?.eyebrow || 'Daily showcase'}</span>
            <span className="auction-pill-divider" aria-hidden="true" />
            <span className="auction-pill-meta">
              {slotsLimit} emerging brands every day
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

      {/* Discovery Section */}
      <section id="launches" className="launches-section">
        <div className="toolbar">
          <div className="toolbar-heading">
            <h2>
              <span className="live-dot" aria-hidden="true" />
              {viewMode === 'next' ? 'Next 20 lineup' : 'Today’s drops'}
            </h2>
            <span className="slots-badge">
              <Crown size={12} strokeWidth={2.4} aria-hidden="true" />
              Max {slotsLimit} slots
            </span>
          </div>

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
              <span
                className={`toggle-status-dot ${revealPhase === 'revealed' || windowInfo.open ? 'live' : ''}`}
                aria-hidden="true"
              />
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

        {(viewMode === 'today' || revealPhase === 'revealed') && (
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
        )}

        <div className="drops-wrapper" aria-live="polite">
          {viewMode === 'next' && revealPhase === 'locked' ? (
            <section className="next-bidding-card" aria-label="Waiting for 5 PM reveal">
              <span className="next-bidding-pill">
                <Flame size={14} aria-hidden="true" />
                {windowInfo.open ? 'Live Auction In Progress' : 'Bidding Closed · Preparing Reveal'}
              </span>
              <h3>
                {windowInfo.open
                  ? 'Brands are bidding right now!'
                  : 'Top 20 lineup is locked & getting ready!'}
              </h3>
              <p>
                {windowInfo.open
                  ? `Abhi brands next day ke Top ${slotsLimit} showcase slots ke liye bid kar rahe hain. 5:00 PM IST par 1-minute grand countdown start hoga aur uske baad fireworks ke saath Next ${slotsLimit} brands reveal hongi.`
                  : `Bidding over ho chuki hai! 5:00 PM IST tak ye card locked rahega — thik 5:00 PM par 1-minute grand countdown start hoga aur fireworks ke saath Next ${slotsLimit} brands reveal hongi.`}
              </p>
              <div className="next-bidding-meta">
                <span>
                  <Clock size={15} aria-hidden="true" />
                  5:00 PM Reveal Countdown in <strong>{formatHMS(msToFivePm)}</strong>
                </span>
                <span>
                  <strong>{currentStandings.length}</strong> / {slotsLimit} slots active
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
          ) : viewMode === 'next' && revealPhase === 'countdown' ? (
            <section className="reveal-countdown-card" aria-label="Grand reveal countdown">
              <span className="reveal-countdown-badge">
                <Sparkles size={14} aria-hidden="true" />
                Grand Reveal Starting
              </span>
              <h3 style={{ margin: 0, fontSize: 'clamp(22px, 2.5vw, 30px)', color: '#fff' }}>
                Revealing Next {slotsLimit} Brands In…
              </h3>
              <div className="reveal-countdown-digits">
                00:{String(countdownSec).padStart(2, '0')}
              </div>
              <div className="reveal-progress-track">
                <div className="reveal-progress-fill" style={{ width: `${countdownProgress}%` }} />
              </div>
              <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: 14.5, margin: '0 auto', maxWidth: '46ch' }}>
                Taiyaar ho jaiye! Countdown 0 hote hi firecrackers celebration ke saath kal ki Top {slotsLimit} emerging brands reveal hongi.
              </p>
            </section>
          ) : !filtered.length ? (
            <EmptyState
              icon={Sparkles}
              title={viewMode === 'next' ? 'No matching brands in Next 20.' : 'No brands here yet.'}
              description="Try a different keyword or category, or explore Today’s 20 showcase."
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
            <div
              key={viewMode === 'next' ? `next-reveal-${revealReplayKey}` : 'today-drops'}
              className={viewMode === 'next' ? 'drops-reveal-anim' : ''}
            >
              {viewMode === 'next' && (
                <div className="reveal-celebration-bar">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                    <Sparkles size={16} color="#b45309" aria-hidden="true" />
                    Tomorrow’s Top {filtered.length} brands revealed — strictly capped at {slotsLimit} slots!
                  </span>
                  <button
                    type="button"
                    className="replay-fx-btn"
                    onClick={triggerFireworks}
                  >
                    <Sparkles size={13} aria-hidden="true" />
                    Replay fireworks (15s)
                  </button>
                </div>
              )}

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
            </div>
          )}
        </div>
      </section>

      {/* Services Preview Band */}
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
