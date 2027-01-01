import { CreditCard, RefreshCw, Search, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { fetchAdminBillingApi } from '../../api/adminApi'
import { EmptyState } from '../../components/common/EmptyState'
import { formatMoney } from '../../utils/helpers'

export function AdminBillingPage() {
  const [data, setData] = useState({ summary: {}, profiles: [], invoices: [] })
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [portalFilter, setPortalFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetchAdminBillingApi({
        q: query.trim(),
        portal: portalFilter,
        category: categoryFilter,
      })
      setData(res)
    } catch {
      // ignore transient error
    } finally {
      setLoading(false)
    }
  }, [query, portalFilter, categoryFilter])

  useEffect(() => {
    const timer = window.setTimeout(load, 180)
    return () => window.clearTimeout(timer)
  }, [load])

  const s = data.summary || {}

  return (
    <div className="anim-in">
      <div className="dash-header">
        <div>
          <h1>Subscriptions &amp; Billing</h1>
          <p>Platform-wide Brand &amp; Customer plans, AutoPay mandates, token auto-recharge rules, and invoices (demo).</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={load}>
          <RefreshCw size={14} aria-hidden="true" />
          Refresh
        </button>
      </div>

      <section className="stats-grid" aria-label="Billing KPIs">
        <div className="stat-card">
          <span>MRR Estimate (Demo)</span>
          <strong className="mono-num">{formatMoney(s.mrrEstimate || 0)}</strong>
        </div>
        <div className="stat-card">
          <span>Paid Subscriptions</span>
          <strong>{s.paidSubscriptions || 0}</strong>
        </div>
        <div className="stat-card">
          <span>AutoPay Active</span>
          <strong>{s.autopayActive || 0}</strong>
        </div>
        <div className="stat-card">
          <span>Total Billed (Demo)</span>
          <strong className="mono-num">{formatMoney(s.totalRevenue || 0)}</strong>
        </div>
      </section>

      <div className="portal-filter-bar" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {[
            ['all', 'All Portals'],
            ['brand', 'Brands'],
            ['customer', 'Customers'],
          ].map(([val, label]) => (
            <button
              key={val}
              type="button"
              className="topic-chip"
              aria-pressed={portalFilter === val}
              onClick={() => setPortalFilter(val)}
            >
              {label}
            </button>
          ))}
          <select
            aria-label="Filter invoice category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{ padding: '7px 12px', fontSize: 13.5, borderRadius: 99 }}
          >
            <option value="all">All categories</option>
            <option value="subscription">Subscription</option>
            <option value="token_topup">Token top-up</option>
            <option value="order">Order</option>
            <option value="service">Service</option>
          </select>
        </div>

        <div className="search-box" style={{ width: 240 }}>
          <Search size={15} className="search-box-icon" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search invoice, user, GSTIN…"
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

      <div style={{ display: 'grid', gap: 20 }}>
        <section className="dash-card">
          <div className="dash-card-head">
            <h2>Active Subscription Profiles ({data.profiles.length})</h2>
          </div>
          {loading ? (
            <p style={{ fontSize: 14, color: 'var(--gray)' }}>Loading profiles…</p>
          ) : data.profiles.length === 0 ? (
            <EmptyState icon={CreditCard} title="No billing profiles yet" description="Profiles appear when Brands or Customers visit Payments & Billing." />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Account</th>
                    <th>Portal</th>
                    <th>Plan</th>
                    <th>AutoPay</th>
                    <th>Auto-Recharge</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {data.profiles.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <strong>{p.ownerName}</strong>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                          {p.maskedEmail}
                          {p.billingDetails?.gstin ? ` · GSTIN ${p.billingDetails.gstin}` : ''}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-neutral" style={{ textTransform: 'uppercase' }}>{p.portalType}</span>
                      </td>
                      <td>
                        <strong>{p.planName}</strong>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{p.billingCycle}</div>
                      </td>
                      <td>
                        <span className={`badge ${p.autopayEnabled ? 'badge-green' : 'badge-neutral'}`}>
                          {p.autopayEnabled ? 'On' : 'Off'}
                        </span>
                      </td>
                      <td style={{ fontSize: 12.5, color: 'var(--gray)' }}>
                        {p.portalType === 'brand' && p.tokenAutoRecharge?.enabled
                          ? `<${p.tokenAutoRecharge.threshold} → +${p.tokenAutoRecharge.topupAmount} TKN`
                          : '—'}
                      </td>
                      <td className="mono-num"><strong>{formatMoney(p.planPrice || 0)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="dash-card">
          <div className="dash-card-head">
            <h2>Invoices &amp; Receipts ({data.invoices.length})</h2>
          </div>
          {data.invoices.length === 0 ? (
            <p style={{ fontSize: 14, color: 'var(--gray)' }}>No invoices generated yet.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Account</th>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {data.invoices.map((inv) => (
                    <tr key={inv.id}>
                      <td className="mono-num"><strong>{inv.invoiceCode}</strong></td>
                      <td>
                        <strong>{inv.ownerName}</strong>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{inv.maskedEmail}</div>
                      </td>
                      <td>{inv.description}</td>
                      <td>
                        <span className="badge badge-neutral">{inv.category}</span>
                      </td>
                      <td className="mono-num"><strong>{formatMoney(inv.total)}</strong></td>
                      <td>
                        <span className={`badge ${inv.status === 'Paid' ? 'badge-green' : 'badge-amber'}`}>
                          {inv.status}
                        </span>
                      </td>
                      <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                        {inv.paidAtMs ? new Date(inv.paidAtMs).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
