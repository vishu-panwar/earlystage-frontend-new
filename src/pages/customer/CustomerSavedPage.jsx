import { ArrowDownUp, ArrowRight, Search, SearchX } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CustomerDropCard } from '../../components/customer/CustomerDropCard'
import { CustomerProductModal } from '../../components/customer/CustomerProductModal'
import { useMarketplace } from '../../hooks/useMarketplace'
import { SORT_OPTIONS } from '../../utils/constants'
import { filterAndSortDrops } from '../../utils/helpers'

export function CustomerSavedPage() {
  const { activeDrops, isSaved } = useMarketplace()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState(SORT_OPTIONS[0])
  const [selectedProduct, setSelectedProduct] = useState(null)

  const savedDrops = useMemo(
    () => activeDrops.filter((p) => !p.demo && isSaved(p.id)),
    [activeDrops, isSaved]
  )
  const categories = useMemo(
    () => ['All', ...new Set(savedDrops.map((p) => p.category).filter(Boolean))],
    [savedDrops]
  )
  const filtered = useMemo(
    () => filterAndSortDrops(savedDrops, { query, category, sort }),
    [savedDrops, query, category, sort]
  )

  return (
    <div className="anim-in">
      <div className="cp-page-head">
        <div>
          <h1>Saved brands</h1>
          <p>Your favourite brands, ready when you are.</p>
        </div>
        <Link to="/customer/discover" className="cp-btn primary">
          Discover drops <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>

      {savedDrops.length === 0 ? (
        <div className="cp-panel">
          <div className="cp-empty">
            <img src="/customer/saved.webp" alt="" />
            <h3>No saved brands yet</h3>
            <p>Tap the heart on a drop to save it here for quick access.</p>
            <Link to="/customer/discover" className="cp-btn primary">
              Discover drops <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="cp-filter-bar">
            <div className="cp-filters">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`cp-filter ${category === cat ? 'selected' : ''}`}
                  aria-pressed={category === cat}
                  onClick={() => setCategory(cat)}
                >
                  {cat === 'All' ? 'All drops' : cat}
                </button>
              ))}
            </div>
            <div className="cp-sorts">
              <label className="cp-inline-search">
                <Search size={16} aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Search saved"
                  aria-label="Search saved brands"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <label className="cp-sort">
                <ArrowDownUp size={15} aria-hidden="true" />
                <select aria-label="Sort saved brands" value={sort} onChange={(e) => setSort(e.target.value)}>
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="cp-cards">
              {filtered.map((p) => (
                <CustomerDropCard key={p.id} product={p} onOpen={setSelectedProduct} />
              ))}
            </div>
          ) : (
            <div className="cp-panel">
              <div className="cp-empty">
                <span className="cp-empty-icon">
                  <SearchX size={28} />
                </span>
                <h3>No matching saved brands</h3>
                <p>Try clearing your filter or search term.</p>
                <button
                  type="button"
                  className="cp-btn"
                  onClick={() => {
                    setQuery('')
                    setCategory('All')
                  }}
                >
                  Clear filters
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {selectedProduct && (
        <CustomerProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  )
}
