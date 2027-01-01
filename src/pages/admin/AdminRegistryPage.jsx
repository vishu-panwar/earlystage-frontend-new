import { BadgeCheck, Building2, ExternalLink, RefreshCw, Search, ShieldCheck, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchAdminRegistryApi, verifyAdminBrandApi } from '../../api/adminApi'
import { EmptyState } from '../../components/common/EmptyState'
import { useMarketplace } from '../../hooks/useMarketplace'

export function AdminRegistryPage() {
  const { showToast } = useMarketplace()
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [verifiedFilter, setVerifiedFilter] = useState('all')
  const [kindFilter, setKindFilter] = useState('all')
  const [updatingId, setUpdatingId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchAdminRegistryApi({
        q: query.trim(),
        verified: verifiedFilter,
        kind: kindFilter,
      })
      setBrands(data.brands || [])
    } catch {
      showToast('Could not load Brand Registry.', 'error')
    } finally {
      setLoading(false)
    }
  }, [query, verifiedFilter, kindFilter, showToast])

  useEffect(() => {
    const timer = window.setTimeout(load, 180)
    return () => window.clearTimeout(timer)
  }, [load])

  const handleToggleVerify = async (brand) => {
    setUpdatingId(brand.id)
    try {
      const nextVerified = !brand.verified
      const res = await verifyAdminBrandApi(brand.id, {
        verified: nextVerified,
        verificationStatus: nextVerified ? 'Verified' : 'Self-Declared',
      })
      setBrands((prev) =>
        prev.map((b) =>
          b.id === brand.id
            ? {
                ...b,
                verified: res.verified,
                commerce: b.commerce
                  ? { ...b.commerce, verificationStatus: res.verificationStatus }
                  : null,
              }
            : b
        )
      )
      showToast(`${brand.name} marked as ${res.verified ? 'Verified' : 'Unverified'}.`, 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update verification.', 'error')
    } finally {
      setUpdatingId(null)
    }
  }

  const verifiedCount = brands.filter((b) => b.verified).length
  const paymentReady = brands.filter((b) => b.commerce?.paymentEnabled).length
  const shippingReady = brands.filter((b) => b.commerce?.hasShippingKey).length

  return (
    <div className="anim-in">
      <div className="dash-header">
        <div>
          <h1>Brand Registry &amp; Verification</h1>
          <p>Review permanent brand pages, GST/DPIIT/FSSAI compliance, payment links, and verify authentic founders.</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={load}>
          <RefreshCw size={14} aria-hidden="true" />
          Refresh
        </button>
      </div>

      <section className="stats-grid" aria-label="Brand Registry KPIs">
        <div className="stat-card">
          <span>Registry Brands</span>
          <strong>{brands.length}</strong>
        </div>
        <div className="stat-card">
          <span>Verified Brands</span>
          <strong>{verifiedCount}</strong>
        </div>
        <div className="stat-card">
          <span>Direct Payment Ready</span>
          <strong>{paymentReady}</strong>
        </div>
        <div className="stat-card">
          <span>Shipping API Linked</span>
          <strong>{shippingReady}</strong>
        </div>
      </section>

      <div className="portal-filter-bar" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {[
            ['all', 'All'],
            ['true', 'Verified'],
            ['false', 'Unverified'],
          ].map(([val, label]) => (
            <button
              key={val}
              type="button"
              className="topic-chip"
              aria-pressed={verifiedFilter === val}
              onClick={() => setVerifiedFilter(val)}
            >
              {label}
            </button>
          ))}
          <select
            aria-label="Filter source"
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
            style={{ padding: '7px 12px', fontSize: 13.5, borderRadius: 99 }}
          >
            <option value="all">All sources</option>
            <option value="community">Community brands</option>
            <option value="sample">Seeded samples</option>
          </select>
        </div>

        <div className="search-box" style={{ width: 250 }}>
          <Search size={15} className="search-box-icon" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search brand, city, slug…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button type="button" className="search-clear-btn" aria-label="Clear search" onClick={() => setQuery('')}>
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      <section className="dash-card">
        {loading ? (
          <p style={{ fontSize: 14, color: 'var(--gray)' }}>Loading Brand Registry…</p>
        ) : brands.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No brands match"
            description="Try adjusting your search or verification filter."
          />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Brand</th>
                  <th>Owner</th>
                  <th>Compliance &amp; Commerce</th>
                  <th>Products</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {brands.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <strong>{b.name}</strong>
                        {b.verified && <BadgeCheck size={15} color="var(--blue)" aria-hidden="true" />}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                        {b.category} · {b.city} · /{b.slug}
                      </div>
                    </td>
                    <td style={{ fontSize: 12.5, color: 'var(--gray)' }}>{b.ownerLabel}</td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {b.commerce?.paymentEnabled && (
                          <span className="badge badge-green" style={{ fontSize: 10.5 }}>
                            Pay: {b.commerce.paymentProvider}
                          </span>
                        )}
                        {b.commerce?.hasShippingKey && (
                          <span className="badge" style={{ fontSize: 10.5 }}>
                            Ship: {b.commerce.shippingProvider.split(' ')[0]}
                          </span>
                        )}
                        {(b.commerce?.trustBadges || []).map((tb) => (
                          <span key={tb.label} className="badge badge-neutral" style={{ fontSize: 10.5 }}>
                            {tb.label}
                          </span>
                        ))}
                        {!b.commerce && (
                          <span style={{ fontSize: 12, color: 'var(--muted)' }}>No compliance profile yet</span>
                        )}
                      </div>
                    </td>
                    <td className="mono-num">
                      {b.productsCount}
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{b.followers} followers</div>
                    </td>
                    <td>
                      <span className={`badge ${b.verified ? 'badge-green' : b.isDraft ? 'badge-amber' : 'badge-neutral'}`}>
                        {b.verified ? 'Verified' : b.isDraft ? 'Draft' : 'Self-Declared'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          disabled={updatingId === b.id}
                          className={`btn btn-sm ${b.verified ? 'btn-secondary' : ''}`}
                          onClick={() => handleToggleVerify(b)}
                        >
                          <ShieldCheck size={14} aria-hidden="true" />
                          {b.verified ? 'Unverify' : 'Verify'}
                        </button>
                        <Link to={`/brands/${b.slug}`} className="btn btn-secondary btn-sm">
                          Page <ExternalLink size={12} aria-hidden="true" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
