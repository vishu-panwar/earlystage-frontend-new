import { ArrowDownUp, Search, SearchX, ShoppingCart } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CustomerDropCard } from '../../components/customer/CustomerDropCard'
import { CustomerProductModal } from '../../components/customer/CustomerProductModal'
import { useCart } from '../../hooks/useCart'
import { useMarketplace } from '../../hooks/useMarketplace'
import { CATEGORIES, SORT_OPTIONS } from '../../utils/constants'
import { filterAndSortDrops } from '../../utils/helpers'

export function CustomerDiscoverPage() {
  const { activeDrops } = useMarketplace()
  const { cartCount } = useCart()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [sort, setSort] = useState(SORT_OPTIONS[0])
  const [selectedProduct, setSelectedProduct] = useState(null)

  const realDrops = useMemo(() => activeDrops.filter((p) => !p.demo), [activeDrops])

  const filtered = useMemo(
    () => filterAndSortDrops(realDrops, { query, category, sort }),
    [realDrops, query, category, sort]
  )

  return (
    <div className="anim-in">
      <div className="cp-page-head cp-discover-head">
        <div>
          <h1>Discover drops</h1>
          <p>
            {realDrops.length > 0
              ? `Explore ${realDrops.length} live emerging brand${realDrops.length === 1 ? '' : 's'} from across India.`
              : 'Real live brand launches appear here as soon as they go live.'}
          </p>
        </div>
        <Link to="/customer/cart" className="cp-btn sm">
          <ShoppingCart size={16} aria-hidden="true" />
          Cart ({cartCount})
        </Link>
      </div>

      <div className="cp-filter-bar">
        <div className="cp-filters" role="group" aria-label="Filter by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`cp-filter ${category === cat ? 'selected' : ''}`}
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
            >
              {cat === 'All' || cat === 'All categories' ? 'All drops' : cat}
            </button>
          ))}
        </div>

        <div className="cp-sorts">
          <label className="cp-inline-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search drops"
              aria-label="Search drops"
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
            {realDrops.length === 0 ? (
              <>
                <h3>No live drops yet</h3>
                <p>Real emerging brands will appear here once approved launches go live.</p>
                <Link to="/registry" className="cp-btn">
                  Browse Brand Registry
                </Link>
              </>
            ) : (
              <>
                <h3>No matching drops</h3>
                <p>Try another brand name, city, or category.</p>
                <button
                  type="button"
                  className="cp-btn"
                  onClick={() => {
                    setQuery('')
                    setCategory(CATEGORIES[0])
                  }}
                >
                  Clear filters
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {selectedProduct && (
        <CustomerProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  )
}
