import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Plus,
  Search,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registryApi } from '../api/registryApi'
import {
  BrandMark,
  RegistryCreateBanner,
  SwipeUnderline,
  VerifiedBadge,
} from '../components/registry/RegistryParts'
import { useAuth } from '../hooks/useAuth'
import { useMarketplace } from '../hooks/useMarketplace'
import {
  compactFollowers,
  REGISTRY_CATEGORIES,
} from '../utils/registryHelpers'

const PAGE_SIZE = 9

export function BrandRegistryPage() {
  const { user } = useAuth()
  const { showToast } = useMarketplace()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('recommended')
  const [category, setCategory] = useState('All brands')
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [page, setPage] = useState(1)

  const [brands, setBrands] = useState([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      registryApi
        .list({
          q: query.trim(),
          sort,
          category,
          verified: verifiedOnly ? 'true' : 'false',
          page,
          limit: PAGE_SIZE,
        })
        .then((data) => {
          if (!active) return
          setBrands(data.brands || [])
          setTotal(data.total || 0)
          setTotalPages(data.totalPages || 1)
          setError('')
          setLoading(false)
        })
        .catch((err) => {
          if (!active) return
          setError(err.response?.data?.error || 'Could not load brand registry.')
          setLoading(false)
        })
    }, query ? 200 : 0)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query, sort, category, verifiedOnly, page, user?.id])

  const handleToggleFollow = async (brand) => {
    if (!user) {
      showToast('Log in to follow brands.', 'info')
      navigate('/login?next=/registry')
      return
    }
    try {
      const res = await registryApi.toggleFollow(brand.id)
      setBrands((prev) =>
        prev.map((b) =>
          b.id === brand.id
            ? { ...b, isFollowing: res.following, totalFollowers: res.totalFollowers }
            : b
        )
      )
      showToast(res.following ? `Following ${brand.name}` : `Unfollowed ${brand.name}`, 'info')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update follow status.', 'error')
    }
  }

  const handleToggleSave = async (brand) => {
    if (!user) {
      showToast('Log in to save favourite brands.', 'info')
      navigate('/login?next=/registry')
      return
    }
    try {
      const res = await registryApi.toggleSave(brand.id)
      setBrands((prev) =>
        prev.map((b) => (b.id === brand.id ? { ...b, isSaved: res.saved } : b))
      )
      showToast(res.saved ? `Saved ${brand.name}` : `Removed ${brand.name} from saved`, 'info')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update saved state.', 'error')
    }
  }

  const resetFilters = () => {
    setQuery('')
    setSort('recommended')
    setCategory('All brands')
    setVerifiedOnly(false)
    setPage(1)
  }

  const scrollToExplore = () => {
    const el = document.getElementById('reg-explore')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  const start = total ? (page - 1) * PAGE_SIZE + 1 : 0
  const end = Math.min(page * PAGE_SIZE, total)
  const chips = ['All brands', ...REGISTRY_CATEGORIES]

  return (
    <div className="es-reg">
      <section className="reg-hero reg-row reg-between">
        <div className="reg-hero-copy">
          <span className="reg-eyebrow">Brand Registry</span>
          <h1>
            Meet the brands.
            <br />
            <span className="reg-blue">
              Share your <SwipeUnderline>story</SwipeUnderline>
            </span>
            <span style={{ color: 'var(--reg-tomato)' }}>.</span>
          </h1>
          <p>
            Discover independent brands across India, or create a page for your
            own products, people and story.
          </p>
          <div className="reg-row reg-hero-actions">
            <Link to="/registry/create" className="reg-btn reg-primary">
              <Plus size={21} strokeWidth={2.35} aria-hidden="true" />
              Create brand page
            </Link>
            <button type="button" className="reg-plain" onClick={scrollToExplore}>
              Explore brands <ArrowDown size={18} strokeWidth={2.25} aria-hidden="true" />
            </button>
            <Link to="/brand-map" className="reg-plain" style={{ color: 'var(--reg-blue)' }}>
              <MapPin size={18} strokeWidth={2.2} aria-hidden="true" />
              Brand Map
            </Link>
          </div>
        </div>
        <div className="reg-hero-artwork">
          <img src="/registry/images/registry.webp" alt="EarlyStage Brand Registry collage" />
        </div>
      </section>

      <section className="reg-directory" id="reg-explore" aria-labelledby="reg-explore-title">
        <div className="reg-row reg-between reg-dir-title">
          <div className="reg-row">
            <span className="reg-live" aria-hidden="true" />
            <h2 id="reg-explore-title">Explore brands</h2>
            <span className="reg-tag" style={{ marginLeft: 12 }}>
              {total}
            </span>
          </div>

          <div className="reg-row reg-controls">
            <label className="reg-row reg-search">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                aria-label="Search brands or cities"
                placeholder="Search brands or cities"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPage(1)
                }}
              />
            </label>
            <label className="reg-row reg-order">
              <select
                aria-label="Sort brands"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value)
                  setPage(1)
                }}
              >
                <option value="recommended">Recommended</option>
                <option value="name">Name A–Z</option>
                <option value="followers">Most followed</option>
                <option value="new">Newest founded</option>
              </select>
            </label>
          </div>
        </div>

        <div className="reg-row reg-between reg-filter">
          <div className="reg-row reg-chips" role="group" aria-label="Select category">
            {chips.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={category === name}
                onClick={() => {
                  setCategory(name)
                  setPage(1)
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <label className="reg-row reg-switch-label">
            <input
              type="checkbox"
              role="switch"
              checked={verifiedOnly}
              onChange={(e) => {
                setVerifiedOnly(e.target.checked)
                setPage(1)
              }}
            />
            <i className="reg-switch-track" aria-hidden="true" />
            Verified only
          </label>
        </div>

        {error && (
          <div className="reg-panel reg-empty">
            <h3>Could not load Brand Registry</h3>
            <p>{error}</p>
            <button type="button" className="reg-btn reg-primary" onClick={resetFilters}>
              Try again
            </button>
          </div>
        )}

        {!error && loading && (
          <div className="reg-brand-grid">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="reg-panel" style={{ height: 320, opacity: 0.6 }} />
            ))}
          </div>
        )}

        {!error && !loading && (
          <div className="reg-brand-grid">
            {brands.length === 0 ? (
              <div className="reg-panel reg-empty">
                <h3>No matching brands</h3>
                <p>Try a different name, city or category.</p>
                <button type="button" className="reg-btn reg-primary" onClick={resetFilters}>
                  Show all brands
                </button>
              </div>
            ) : (
              brands.map((brand) => {
                const imgSrc = brand.thumbnail || brand.cover
                return (
                  <article key={brand.id} className="reg-profile-card reg-panel">
                    <div className="reg-card-photo">
                      <Link to={`/brands/${brand.slug}`} aria-label={`View ${brand.name}`}>
                        {imgSrc ? (
                          <img src={imgSrc} alt={brand.name} />
                        ) : (
                          <div className="reg-default-cover">
                            <span>{brand.name}</span>
                          </div>
                        )}
                      </Link>
                      <button
                        type="button"
                        className="reg-fav-btn"
                        aria-label={`Save ${brand.name}`}
                        aria-pressed={brand.isSaved}
                        onClick={() => handleToggleSave(brand)}
                      >
                        <Heart
                          size={19}
                          fill={brand.isSaved ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <div className="reg-card-text">
                      <div className="reg-row reg-between reg-over">
                        <BrandMark brand={brand} size={60} />
                        <button
                          type="button"
                          className="reg-btn reg-small reg-follow-btn"
                          aria-pressed={brand.isFollowing}
                          aria-label={`Follow ${brand.name}`}
                          onClick={() => handleToggleFollow(brand)}
                        >
                          {brand.isFollowing ? (
                            <>
                              <Check size={15} strokeWidth={2.4} aria-hidden="true" />
                              Following
                            </>
                          ) : (
                            <>
                              <Plus size={15} strokeWidth={2.4} aria-hidden="true" />
                              Follow
                            </>
                          )}
                        </button>
                      </div>

                      <h3 className="reg-row">
                        <Link to={`/brands/${brand.slug}`}>{brand.name}</Link>
                        {brand.verified && <VerifiedBadge size={21} />}
                      </h3>

                      <p className="reg-row reg-card-meta">
                        {brand.category}
                        <b style={{ margin: '0 3px', color: '#757878' }}>·</b>
                        <MapPin size={15} aria-hidden="true" />
                        {brand.city.split(',')[0]}
                      </p>

                      <div className="reg-row reg-between reg-card-bottom">
                        <span className="reg-row">
                          <Users size={16} aria-hidden="true" />
                          {compactFollowers(brand.totalFollowers)} followers
                        </span>
                        <Link
                          to={`/brands/${brand.slug}`}
                          className="reg-link"
                          aria-label={`View brand ${brand.name}`}
                        >
                          View brand <ArrowRight size={17} strokeWidth={2.1} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                )
              })
            )}
          </div>
        )}

        {!loading && total > 0 && (
          <div className="reg-row reg-between reg-pagination">
            <span role="status">
              Showing {start}–{end} of {total} brands
            </span>
            {totalPages > 1 && (
              <div className="reg-row reg-page-nums">
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={page <= 1}
                  onClick={() => {
                    setPage((p) => p - 1)
                    scrollToExplore()
                  }}
                >
                  <ChevronLeft size={17} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`Page ${n}`}
                    aria-current={n === page ? 'page' : undefined}
                    onClick={() => {
                      setPage(n)
                      scrollToExplore()
                    }}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label="Next page"
                  disabled={page >= totalPages}
                  onClick={() => {
                    setPage((p) => p + 1)
                    scrollToExplore()
                  }}
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      <RegistryCreateBanner />
    </div>
  )
}
