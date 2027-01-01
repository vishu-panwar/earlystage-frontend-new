import { ArrowDownUp, ArrowRight, Clock3, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CustomerDropCard } from '../../components/customer/CustomerDropCard'
import { CustomerProductModal } from '../../components/customer/CustomerProductModal'
import { useMarketplace } from '../../hooks/useMarketplace'
import { SORT_OPTIONS } from '../../utils/constants'
import { filterAndSortDrops } from '../../utils/helpers'

export function CustomerEndingSoonPage() {
  const { activeDrops } = useMarketplace()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState(SORT_OPTIONS[1] || SORT_OPTIONS[0])
  const [selectedProduct, setSelectedProduct] = useState(null)

  const endingDrops = useMemo(
    () => activeDrops.filter((p) => !p.demo && p.days > 0 && p.days <= 7).sort((a, b) => a.days - b.days),
    [activeDrops]
  )
  const categories = useMemo(
    () => ['All', ...new Set(endingDrops.map((p) => p.category).filter(Boolean))],
    [endingDrops]
  )
  const filtered = useMemo(
    () => filterAndSortDrops(endingDrops, { query, category, sort }),
    [endingDrops, query, category, sort]
  )

  return (
    <div className="anim-in">
      <div className="cp-page-head">
        <div>
          <h1>Ending soon</h1>
          <p>These drops leave the storefront within seven days.</p>
        </div>
        <Link to="/customer/discover" className="cp-btn primary">
          Discover drops <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>

      {endingDrops.length === 0 ? (
        <div className="cp-panel">
          <div className="cp-empty">
            <span className="cp-empty-icon">
              <Clock3 size={28} />
            </span>
            <h3>No launches ending this week</h3>
            <p>Every live drop still has plenty of time left in its 60-day window.</p>
            <Link to="/customer/discover" className="cp-btn primary">
              Explore drops <ArrowRight size={16} aria-hidden="true" />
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
                  placeholder="Search drops"
                  aria-label="Search ending soon drops"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <label className="cp-sort">
                <ArrowDownUp size={15} aria-hidden="true" />
                <select aria-label="Sort drops" value={sort} onChange={(e) => setSort(e.target.value)}>
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="cp-cards">
            {filtered.map((p) => (
              <CustomerDropCard key={p.id} product={p} deadline onOpen={setSelectedProduct} />
            ))}
          </div>
        </>
      )}

      {selectedProduct && (
        <CustomerProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  )
}
