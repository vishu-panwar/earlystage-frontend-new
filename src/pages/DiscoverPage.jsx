import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Clock3,
  Crown,
  Flame,
  Heart,
  Info,
  Map as MapIcon,
  MapPin,
  Package,
  Plus,
  Search,
  Sparkles,
  Store,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DropCard } from '../components/common/DropCard'
import { EmptyState } from '../components/common/EmptyState'
import { FireworksOverlay } from '../components/common/FireworksOverlay'
import { useSiteConfig } from '../context/siteConfigStore'
import { DISCOVER_CITIES, INDIA_REGIONS } from '../data/indiaRegions'
import { useMarketplace } from '../hooks/useMarketplace'
import { useServices } from '../hooks/useServices'
import { CATEGORIES, HOUR_MS, SORT_OPTIONS, TOPIC_LABELS } from '../utils/constants'
import { filterAndSortDrops, safeURL } from '../utils/helpers'
import '../styles/discover-editorial.css'

const MAX_SLOTS = 20
const REVEAL_START_MS_FROM_DAY = 17 * HOUR_MS // 5:00:00 PM IST
const REVEAL_END_MS_FROM_DAY = 17 * HOUR_MS + 60_000 // 5:01:00 PM IST
const OFFER_TYPES = ['All', 'Product', 'Service']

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

function isServiceDrop(p) {
  return Boolean(
    p?.digital ||
      p?.offerType === 'Service' ||
      p?.category === 'Software & services'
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

function resolvePhoto(photo, brand) {
  if (photo && /^\/drops\/[a-z0-9-]+\.(png|webp|jpg|svg)$/i.test(photo)) return photo
  const safe = safeURL(photo)
  if (safe) return safe
  return BRAND_PHOTO_FALLBACKS[String(brand || '').trim().toLowerCase()] || ''
}

function getCarouselSize() {
  if (typeof window === 'undefined') return 3
  if (window.innerWidth < 700) return 1
  if (window.innerWidth < 1080) return 2
  return 3
}

function BrushStroke() {
  return (
    <svg
      aria-hidden="true"
      className="es-disc-brush"
      viewBox="0 0 260 20"
      preserveAspectRatio="none"
    >
      <path
        d="M1 17C37 5 205 -3 247 4 256 5 260 9 258 10 196 4 72 14 2 20Z"
        fill="#ffc400"
      />
    </svg>
  )
}

export function DiscoverPage() {
  const {
    activeDrops,
    catalogue,
    applications,
    currentStandings,
    windowInfo,
    now,
    isSaved,
    toggleSave,
  } = useMarketplace()
  const { services } = useServices()
  const { site, auctionRules } = useSiteConfig()

  const [viewMode, setViewMode] = useState('today') // 'today' | 'next'
  const [offerType, setOfferType] = useState('All') // 'All' | 'Product' | 'Service'
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [sort, setSort] = useState(SORT_OPTIONS[0])
  const [sortOpen, setSortOpen] = useState(false)
  const [fireworksActive, setFireworksActive] = useState(false)
  const [revealReplayKey, setRevealReplayKey] = useState(0)
  const [endingIndex, setEndingIndex] = useState(0)
  const [carouselSize, setCarouselSize] = useState(getCarouselSize)
  const [selectedCityIndex, setSelectedCityIndex] = useState(null)

  const prevPhaseRef = useRef('')
  const celebratedDayRef = useRef(null)
  const searchRef = useRef(null)
  const sortRef = useRef(null)

  const slotsLimit = Math.min(MAX_SLOTS, Number(auctionRules?.slots) || MAX_SLOTS)

  // Track responsive Ending Soon carousel capacity
  useEffect(() => {
    const onResize = () => setCarouselSize(getCarouselSize())
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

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
  const countdownProgress = Math.min(
    100,
    Math.max(0, ((60_000 - msLeftInCountdown) / 60_000) * 100)
  )

  const triggerFireworks = useCallback(() => {
    setFireworksActive(true)
    setRevealReplayKey((k) => k + 1)
  }, [])

  // Auto-fire 15s celebration when crossing into 'revealed' or first opening Next 20 after 5:01 PM
  useEffect(() => {
    const prev = prevPhaseRef.current
    prevPhaseRef.current = revealPhase
    if (viewMode !== 'next') return
    if (
      revealPhase === 'revealed' &&
      (prev === 'countdown' || celebratedDayRef.current !== windowInfo.day)
    ) {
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

  // Apply offer-type filter counts against current list + query
  const queryMatched = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return baseList
    return baseList.filter((p) =>
      `${p.brand} ${p.title} ${p.city} ${p.category}`.toLowerCase().includes(q)
    )
  }, [baseList, query])

  const offerCounts = useMemo(() => {
    let servicesCount = 0
    for (const p of queryMatched) {
      if (isServiceDrop(p)) servicesCount += 1
    }
    return {
      All: queryMatched.length,
      Product: queryMatched.length - servicesCount,
      Service: servicesCount,
    }
  }, [queryMatched])

  const typedBase = useMemo(() => {
    if (offerType === 'All') return baseList
    return baseList.filter((p) =>
      offerType === 'Service' ? isServiceDrop(p) : !isServiceDrop(p)
    )
  }, [baseList, offerType])

  const categoryCounts = useMemo(() => {
    const counts = { [CATEGORIES[0]]: typedBase.length }
    for (const p of typedBase) {
      counts[p.category] = (counts[p.category] || 0) + 1
    }
    return counts
  }, [typedBase])

  const filtered = useMemo(() => {
    if (viewMode === 'next') {
      const q = query.trim().toLowerCase()
      return typedBase
        .filter((p) => {
          if (category !== CATEGORIES[0] && p.category !== category) return false
          if (!q) return true
          return `${p.brand} ${p.title} ${p.city} ${p.category}`.toLowerCase().includes(q)
        })
        .slice(0, slotsLimit)
    }
    return filterAndSortDrops(typedBase, { query, category, sort }).slice(0, slotsLimit)
  }, [viewMode, typedBase, query, category, sort, slotsLimit])

  const showPodium =
    offerType === 'All' &&
    !query.trim() &&
    category === CATEGORIES[0] &&
    (viewMode === 'next' || sort === 'Newest') &&
    filtered.length > 0

  // Guaranteed unique #1 (Gold), #2 (Silver), #3 (Bronze) — rest #4..#20 render cleanly without crowns
  const king = showPodium ? filtered[0] : null
  const runners = showPodium ? filtered.slice(1, 3) : []
  const restDrops = showPodium ? filtered.slice(3, slotsLimit) : filtered
  const showFounderTile =
    showPodium && viewMode === 'today' && restDrops.length === 17

  // Ending soon live carousel (strictly distinct brands in final 7 days)
  const expiringDrops = useMemo(() => {
    const seen = new Set()
    return [...activeDrops]
      .filter((p) => !p.archive && Number(p.days) <= 7)
      .sort((a, b) => (a.days ?? 99) - (b.days ?? 99))
      .filter((p) => {
        const key = String(p.brand || p.id).trim().toLowerCase()
        if (!key || seen.has(key)) return false
        seen.add(key)
        return true
      })
  }, [activeDrops])

  const visibleExpiring = useMemo(() => {
    if (!expiringDrops.length) return []
    const take = Math.min(carouselSize, expiringDrops.length)
    return Array.from(
      { length: take },
      (_, i) => expiringDrops[(endingIndex + i) % expiringDrops.length]
    )
  }, [expiringDrops, carouselSize, endingIndex])

  // Brand map — default to the first city that actually has a live drop, if any
  const defaultCityIndex = useMemo(() => {
    const idx = DISCOVER_CITIES.findIndex((c) =>
      todayTwenty.some(
        (p) => String(p.city || '').trim().toLowerCase() === c.city.toLowerCase()
      )
    )
    return idx >= 0 ? idx : 0
  }, [todayTwenty])

  const activeCityIndex = selectedCityIndex ?? defaultCityIndex
  const activeCity = DISCOVER_CITIES[activeCityIndex] || DISCOVER_CITIES[0]

  const cityMatches = useMemo(
    () =>
      todayTwenty
        .filter(
          (p) =>
            String(p.city || '').trim().toLowerCase() === activeCity.city.toLowerCase()
        )
        .slice(0, 3),
    [todayTwenty, activeCity]
  )

  const featuredStrip = useMemo(() => todayTwenty.slice(0, 3), [todayTwenty])

  const clearFilters = () => {
    setQuery('')
    setOfferType('All')
    setCategory(CATEGORIES[0])
    setSort(SORT_OPTIONS[0])
  }

  const isDefaultHero = !site?.hero || site.hero === '/hero.webp' || site.hero === '/discover/hero-box.webp'
  const heroSrc = isDefaultHero ? '/discover/hero-box.webp' : site.hero

  return (
    <div className="anim-in es-disc">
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
            <Sparkles size={14} color="#e49900" aria-hidden="true" />
          </a>

          {site?.title && site.title !== '20 brands a day. 60 days to shop.' ? (
            <h1>{site.title}</h1>
          ) : (
            <h1>
              20 brands a day.
              <br />
              <em>
                60 days to{' '}
                <span className="es-disc-brush-wrap">
                  shop
                  <BrushStroke />
                </span>
                <span className="hero-dot">.</span>
              </em>
            </h1>
          )}

          <p className="hero-lead">
            {site?.body ||
              'Discover India’s newest brands before they’re gone — 0% platform commission.'}
          </p>

          <div className="hero-actions">
            <a href="#launches" className="btn btn-lg">
              {site?.cta || 'Shop the drops'}
              <ArrowDown size={17} strokeWidth={2.4} aria-hidden="true" />
            </a>
            <Link to="/how" className="text-link">
              <span className="es-disc-play" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true">
                  <path d="M4 2L14 8 4 14Z" fill="currentColor" />
                </svg>
              </span>
              How it works
            </Link>
          </div>
        </div>

        <div className="hero-visual es-disc-hero-visual">
          {isDefaultHero && (
            <svg
              className="es-disc-orbit"
              viewBox="0 0 620 390"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M105 112C-46 221 15 317 291 262S681 105 516 75"
                stroke="#72b82f"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <g strokeWidth="5" strokeLinecap="round">
                <path
                  d="M210 36l-7-20m-8 28-16-11m48-2 3-14"
                  stroke="#ff5137"
                />
              </g>
              <path
                d="M45 114l6 18 13 5-14 6-6 17-5-17-14-6 14-5Z"
                stroke="#ffb700"
                strokeWidth="3"
              />
              <path
                d="M555 206l6 17 14 6-14 6-6 17-6-17-14-6 14-6Z"
                stroke="#ffc100"
                strokeWidth="3"
              />
            </svg>
          )}
          <img
            src={heroSrc}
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

          <div
            className="drops-view-toggle"
            role="tablist"
            aria-label="Switch between Today's 20 and Next 20 brands"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'today'}
              className={viewMode === 'today' ? 'active' : ''}
              onClick={() => setViewMode('today')}
            >
              Today’s {todayTwenty.length || 20}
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
                className={`toggle-status-dot ${
                  revealPhase === 'revealed' || windowInfo.open ? 'live' : ''
                }`}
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
          <div className="es-disc-filters">
            <div
              className="es-disc-type-group"
              role="group"
              aria-label="Filter by offer type"
            >
              {OFFER_TYPES.map((type) => {
                const active = offerType === type
                return (
                  <button
                    key={type}
                    type="button"
                    className="es-disc-pill"
                    aria-pressed={active}
                    onClick={() => setOfferType(type)}
                  >
                    {type === 'Product' && <Package size={14} aria-hidden="true" />}
                    {type === 'Service' && <Briefcase size={14} aria-hidden="true" />}
                    <span>{type === 'All' ? 'All drops' : `${type}s`}</span>
                    <span className="es-disc-pill-count">{offerCounts[type]}</span>
                  </button>
                )
              })}
            </div>

            <div
              className="es-disc-cat-group"
              role="group"
              aria-label="Filter by category"
            >
              {TOPIC_LABELS.map((label, idx) => {
                const catValue = CATEGORIES[idx]
                const active = category === catValue
                const count = categoryCounts[catValue] || 0
                if (idx > 0 && count === 0 && !active) return null
                return (
                  <button
                    key={catValue}
                    type="button"
                    className="es-disc-pill"
                    aria-pressed={active}
                    onClick={() => setCategory(catValue)}
                  >
                    <span>{idx === 0 ? 'All' : label}</span>
                    <span className="es-disc-pill-count">{count}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        <div className="es-disc-drops-wrap" aria-live="polite">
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
              <p
                style={{
                  color: 'rgba(255,255,255,0.82)',
                  fontSize: 14.5,
                  margin: '0 auto',
                  maxWidth: '46ch',
                }}
              >
                Taiyaar ho jaiye! Countdown 0 hote hi firecrackers celebration ke saath
                kal ki Top {slotsLimit} emerging brands reveal hongi.
              </p>
            </section>
          ) : !filtered.length ? (
            <EmptyState
              icon={Sparkles}
              title={
                viewMode === 'next'
                  ? 'No matching brands in Next 20.'
                  : 'No matching drops found.'
              }
              description="Try another keyword, offer type or category, or explore Today’s 20 showcase."
              action={
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => (viewMode === 'next' ? setViewMode('today') : clearFilters())}
                >
                  {viewMode === 'next' ? 'See Today’s 20' : 'Clear filters'}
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
                    Tomorrow’s Top {filtered.length} brands revealed — strictly capped at{' '}
                    {slotsLimit} slots!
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
                <div className="es-dcard-podium">
                  <div className="es-dcard-podium-king">
                    <DropCard product={king} podium displayRank={1} />
                  </div>
                  {runners.length > 0 && (
                    <div className="es-dcard-podium-runners">
                      {runners.map((p, idx) => (
                        <DropCard key={p.id} product={p} podium displayRank={idx + 2} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {(restDrops.length > 0 || showFounderTile) && (
                <div className="es-dcard-grid">
                  {restDrops.map((p, idx) => (
                    <DropCard
                      key={p.id}
                      product={p}
                      podium={false}
                      displayRank={showPodium ? idx + 4 : null}
                    />
                  ))}

                  {showFounderTile && (
                    <article className="es-disc-founder-tile">
                      <img src="/discover/registry.webp" alt="" loading="lazy" />
                      <div>
                        <h3>Ready to launch?</h3>
                        <p>Give your brand 60 days in the spotlight.</p>
                        <Link
                          to="/apply"
                          className="btn btn-sm"
                          style={{ marginTop: 12 }}
                        >
                          Submit a drop
                          <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Ending Soon Carousel */}
      <section className="es-disc-chunk" id="ending" aria-labelledby="ending-heading">
        <div className="es-disc-section-lead">
          <div>
            <small className="es-disc-kicker hot">
              <Clock3 size={14} aria-hidden="true" />
              Final week
            </small>
            <h2 id="ending-heading">
              Ending soon<span className="es-disc-period">.</span>
            </h2>
            <p>
              Each drop stays live for 60 days. Shop these picks before they leave
              the showcase.
            </p>
          </div>
          {expiringDrops.length > 1 && (
            <div className="es-disc-arrows">
              <button
                type="button"
                className="es-disc-icon-btn"
                aria-label="Previous expiring drop"
                onClick={() =>
                  setEndingIndex(
                    (i) => (i - 1 + expiringDrops.length) % expiringDrops.length
                  )
                }
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="es-disc-icon-btn"
                aria-label="Next expiring drop"
                onClick={() =>
                  setEndingIndex((i) => (i + 1) % expiringDrops.length)
                }
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div className="es-disc-last-grid" aria-live="polite">
          {visibleExpiring.length > 0 ? (
            visibleExpiring.map((p) => (
              <DropCard key={p.id} product={p} podium={false} ending />
            ))
          ) : (
            <EmptyState
              icon={Calendar}
              title="You have time"
              description="No drops are in their final week today."
              action={
                <a href="#launches" className="btn btn-sm">
                  Explore drops
                </a>
              }
            />
          )}
        </div>

        <div className="es-disc-explain">
          <Info size={17} aria-hidden="true" />
          <p>
            When a drop ends, its brand page stays in the Registry. Save your
            favourites to keep track of their next launch.
          </p>
          <Link to="/how">
            How drops work
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Brand Registry Editorial Split */}
      <section className="es-disc-chunk" id="brands" aria-labelledby="brands-heading">
        <div className="es-disc-registry">
          <div className="es-disc-portraits">
            <img
              src="/discover/founders.webp"
              alt="Three founders with their products"
              loading="lazy"
            />
            <div className="es-disc-paper-note">
              Meet the makers
              <Heart size={19} aria-hidden="true" />
            </div>
          </div>

          <div className="es-disc-editorial">
            <small className="es-disc-kicker">
              <Store size={14} aria-hidden="true" />
              Brand registry
            </small>
            <h2 id="brands-heading">
              Every brand has
              <br />a{' '}
              <em className="es-disc-brush-wrap">
                story
                <BrushStroke />
              </em>
              .
            </h2>
            <p>
              Get to know the founders and co-founders behind each startup. Explore
              their permanent brand page, products and services, then save your
              favourites for updates inside your portal.
            </p>
            <details className="es-disc-founder-guide">
              <summary>
                How do I create my brand page?
                <ChevronDown size={16} aria-hidden="true" />
              </summary>
              <ol>
                <li>Choose your page address, upload your logo and add your city.</li>
                <li>Tell your startup story and introduce the founding team.</li>
                <li>
                  Add offers with photos and prices. Preview your page, then publish
                  it permanently in the Registry.
                </li>
              </ol>
            </details>
            <div className="es-disc-wrapline">
              <Link to="/registry" className="btn">
                Browse brands
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/registry/create" className="es-disc-textlink">
                Create a brand page
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {featuredStrip.length > 0 && (
          <div className="es-disc-brand-strip">
            {featuredStrip.map((p) => {
              const img = resolvePhoto(p.photo, p.brand)
              const saved = isSaved(p.id)
              return (
                <div key={p.id} className="es-disc-brand-card">
                  <Link to={`/product/${p.id}`} className="es-disc-compact-brand">
                    {img ? (
                      <img
                        src={img}
                        alt=""
                        className="es-disc-compact-thumb"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="es-disc-compact-thumb" aria-hidden="true">
                        {(p.brand || 'E').charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span>
                      {p.brand}
                      <small>{p.city || p.category}</small>
                    </span>
                  </Link>
                  <button
                    type="button"
                    className="es-disc-follow-btn"
                    aria-pressed={saved}
                    aria-label={`${saved ? 'Unsave' : 'Save'} ${p.brand}`}
                    onClick={() => toggleSave(p.id)}
                  >
                    {saved ? (
                      <Check size={14} aria-hidden="true" />
                    ) : (
                      <Plus size={14} aria-hidden="true" />
                    )}
                    {saved ? 'Saved' : 'Save'}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Interactive Brand Map Split */}
      <section className="es-disc-chunk" id="map" aria-labelledby="map-heading">
        <div className="es-disc-geography">
          <div className="es-disc-editorial">
            <small className="es-disc-kicker">
              <MapIcon size={14} aria-hidden="true" />
              Brand map
            </small>
            <h2 id="map-heading">
              Find a brand
              <br />
              near <em>you.</em>
            </h2>
            <p>
              Pick a pin to see what’s launching in that city. Open the full map to
              explore verified brands across states and districts.
            </p>

            <div className="es-disc-pin-card" aria-live="polite">
              <div className="es-disc-pin-place">
                <MapPin size={17} aria-hidden="true" />
                <b>
                  {activeCity.city}, {activeCity.state}
                </b>
              </div>
              {cityMatches.length > 0 ? (
                cityMatches.map((p) => {
                  const img = resolvePhoto(p.photo, p.brand)
                  return (
                    <Link
                      key={p.id}
                      to={`/product/${p.id}`}
                      className="es-disc-map-link"
                    >
                      {img ? (
                        <img
                          src={img}
                          alt=""
                          className="es-disc-compact-thumb"
                          style={{ width: 44, height: 44, borderRadius: 11 }}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span
                          className="es-disc-compact-thumb"
                          style={{ width: 44, height: 44, borderRadius: 11, fontSize: 15 }}
                          aria-hidden="true"
                        >
                          {(p.brand || 'E').charAt(0).toUpperCase()}
                        </span>
                      )}
                      <span className="es-disc-map-meta">
                        <b>{p.brand}</b>
                        <small>{p.title}</small>
                      </span>
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  )
                })
              ) : (
                <p className="es-disc-pin-empty">
                  No active drops in {activeCity.city} today. Explore the full map
                  for all registered brands.
                </p>
              )}
            </div>

            <Link to="/brand-map" className="btn">
              Explore brand map
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="es-disc-map-area">
            <div className="es-disc-india">
              <svg viewBox="0 0 600 660" role="img" aria-label="Map of India">
                {INDIA_REGIONS.map((r) => (
                  <path
                    key={r.code || r.name}
                    d={r.path}
                    className={
                      activeCity.state === r.name ? 'es-disc-state-selected' : ''
                    }
                  />
                ))}
              </svg>
              {DISCOVER_CITIES.map((c, idx) => (
                <button
                  key={c.city}
                  type="button"
                  className="es-disc-pin"
                  aria-label={c.city}
                  title={c.city}
                  aria-pressed={idx === activeCityIndex}
                  style={{
                    left: `${(c.x / 600) * 100}%`,
                    top: `${(c.y / 660) * 100}%`,
                  }}
                  onClick={() => setSelectedCityIndex(idx)}
                >
                  <MapPin size={26} fill="currentColor" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* EarlyStage Services Cream Split */}
      <section className="es-disc-chunk" id="services" aria-labelledby="services-heading">
        <div className="es-disc-services">
          <div className="es-disc-editorial">
            <small className="es-disc-kicker">
              <Briefcase size={14} aria-hidden="true" />
              EarlyStage services
            </small>
            <h2 id="services-heading">
              Start your business.
              <br />
              Build your brand<span className="es-disc-period">.</span>
            </h2>
            <p>
              Get help with registration, GST, trademarks, branding, websites and
              apps. Choose a service to see what’s included and request a quote.
            </p>
            <Link to="/services" className="btn">
              Explore all services
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="es-disc-service-tiles">
            {services.slice(0, 6).map((svc) => (
              <Link key={svc.slug} to="/services" className="es-disc-tile">
                <img src={svc.image} alt="" loading="lazy" />
                <span>
                  {svc.title}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Startup Course & Incubation Band */}
      <section className="es-disc-chunk" id="course" aria-labelledby="course-heading">
        <div className="es-disc-course">
          <div className="es-disc-editorial">
            <small className="es-disc-kicker">
              <Sparkles size={14} aria-hidden="true" />
              Coming soon
            </small>
            <h2 id="course-heading">
              Startup course
              <br />
              <em>&amp; incubation.</em>
            </h2>
            <p>
              A founder-first program covering validation, compliance, branding,
              direct-to-consumer sales and launch readiness — built for emerging
              Indian startups.
            </p>
            <div className="es-disc-wrapline">
              <Link to="/course" className="btn es-disc-lemon">
                Get launch updates
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/course" className="es-disc-textlink">
                Preview course
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="es-disc-course-art">
            <img
              src="/discover/course.webp"
              alt="Books, a keyboard and a rocket lifting off"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* How Can We Help? Band */}
      <section className="es-disc-chunk" id="help" aria-labelledby="help-heading">
        <div className="es-disc-support">
          <img src="/discover/expert.webp" alt="" loading="lazy" />
          <div>
            <h2 id="help-heading">How can we help?</h2>
            <p>
              Get answers, raise a support ticket or contact the Grievance Officer.
            </p>
          </div>
          <div className="es-disc-support-actions">
            <Link to="/how" className="btn btn-secondary">
              How it works
            </Link>
            <Link to="/contact" className="btn">
              Contact us
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
