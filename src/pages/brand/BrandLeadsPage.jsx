import { ArrowRight, ArrowUpRight, Inbox, Search, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BrandModal } from '../../components/brand/BrandModal'
import { EmptyState } from '../../components/common/EmptyState'
import { useMarketplace } from '../../hooks/useMarketplace'
import { LEAD_STAGES } from '../../utils/constants'
import { formatDateIN, getInitials } from '../../utils/customerPortalHelpers'

function chipTone(status) {
  if (status === 'New') return 'blue'
  if (status === 'Closed') return 'gray'
  return ''
}

export function BrandLeadsPage() {
  const { interests, findProduct, updateLeadStatus } = useMarketplace()
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  const [stageFilter, setStageFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [activeLead, setActiveLead] = useState(null)

  const rows = interests.filter((i) => {
    if (stageFilter !== 'All' && (i.status || 'New') !== stageFilter) return false
    const q = query.trim().toLowerCase()
    if (!q) return true
    const product = findProduct(i.listingId)
    return `${product?.brand || ''} ${product?.title || ''} ${i.customerName || ''} ${i.customerEmail || ''} ${i.note || ''}`
      .toLowerCase()
      .includes(q)
  })

  if (isAdmin) {
    return (
      <div className="anim-in">
        <div className="dash-header">
          <div>
            <h1>Lead Inbox</h1>
            <p>Respond to customers who expressed interest in live drops ({interests.length} total).</p>
          </div>
          <div className="search-box" style={{ width: 240 }}>
            <Search size={15} className="search-box-icon" aria-hidden="true" />
            <input type="search" placeholder="Search brand, customer, note…" value={query} onChange={(e) => setQuery(e.target.value)} />
            {query && (
              <button type="button" className="search-clear-btn" aria-label="Clear search" onClick={() => setQuery('')}>
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        <div className="portal-filter-bar">
          {['All', ...LEAD_STAGES].map((st) => (
            <button key={st} type="button" className="topic-chip" aria-pressed={stageFilter === st} onClick={() => setStageFilter(st)}>
              {st}
            </button>
          ))}
        </div>

        {rows.length > 0 ? (
          <div className="stack-list">
            {rows.map((lead) => {
              const product = findProduct(lead.listingId)
              return (
                <article key={lead.id} className="listing-row-card">
                  <div>
                    <h3>{product?.brand || 'Brand'} — {product?.title || 'Product'}</h3>
                    <p style={{ marginTop: 4, fontSize: 14.5 }}>
                      {lead.customerName && <strong>{lead.customerName}: </strong>}
                      {lead.note || 'Customer expressed early interest.'}
                    </p>
                    {lead.customerEmail && (
                      <p style={{ marginTop: 3, fontSize: 12.5, color: 'var(--muted)' }}>{lead.customerEmail}</p>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <select value={lead.status || 'New'} onChange={(e) => updateLeadStatus(lead.id, e.target.value)} style={{ padding: '7px 12px', fontSize: 13.5 }}>
                      {LEAD_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <EmptyState icon={Inbox} title="No leads in this view" description="Customer interest notes appear here." />
        )}
      </div>
    )
  }

  return (
    <div className="anim-in">
      <div className="bp-page-head">
        <div>
          <h1>Lead inbox</h1>
          <p>Review customer questions and follow up on interest in your drops.</p>
        </div>
        <Link to="/" className="bp-btn">
          Storefront <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div className="bp-filters" role="group" aria-label="Filter leads">
          {['All', ...LEAD_STAGES].map((st) => (
            <button
              key={st}
              type="button"
              className={`bp-filter ${stageFilter === st ? 'selected' : ''}`}
              aria-pressed={stageFilter === st}
              onClick={() => setStageFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>
        <label className="bp-inline-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search leads"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      <div className="bp-records">
        {rows.length === 0 ? (
          <div className="bp-panel bp-wide">
            <div className="bp-empty">
              <img src="/brand/leads.webp" alt="" />
              <h3>No leads here yet</h3>
              <p>Customer questions sent from your live product pages appear here.</p>
              <Link to="/" className="bp-btn">Open storefront</Link>
            </div>
          </div>
        ) : (
          rows.map((lead) => {
            const product = findProduct(lead.listingId)
            const status = lead.status || 'New'
            return (
              <article key={lead.id} className="bp-panel">
                <div className="bp-record-top">
                  <span>
                    <b>#{String(lead.id).slice(-6).toUpperCase()}</b>
                    {lead.createdAt ? ` · ${formatDateIN(lead.createdAt, true)}` : ''}
                  </span>
                  <span className={`bp-chip ${chipTone(status)}`}>{status}</span>
                </div>

                <div className="bp-line-row" style={{ paddingTop: 4, paddingBottom: 4 }}>
                  <span className="bp-avatar">{getInitials(lead.customerName || 'C')}</span>
                  <span className="bp-rowtext">
                    <strong>{lead.customerName || 'Customer'}</strong>
                    <small>{lead.customerEmail || product?.brand || 'Interested shopper'}</small>
                  </span>
                </div>

                <p className="bp-quote">{lead.note || 'Registered early interest.'}</p>

                <div className="bp-record-foot">
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--bp-muted)' }}>
                    {product?.brand || 'EarlyStage drop'}
                  </span>
                  <button
                    type="button"
                    className="bp-btn sm"
                    onClick={() => setActiveLead(lead)}
                  >
                    Conversation <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </article>
            )
          })
        )}
      </div>

      {activeLead && (() => {
        const product = findProduct(activeLead.listingId)
        const status = activeLead.status || 'New'
        return (
          <BrandModal
            title={`Lead #${String(activeLead.id).slice(-6).toUpperCase()}`}
            onClose={() => setActiveLead(null)}
          >
            <div className="bp-line-row" style={{ paddingTop: 0 }}>
              <span className="bp-avatar">{getInitials(activeLead.customerName || 'C')}</span>
              <span className="bp-rowtext">
                <strong>{activeLead.customerName || 'Customer'}</strong>
                <small>{activeLead.customerEmail || '—'}</small>
              </span>
              <span className={`bp-chip ${chipTone(status)}`}>{status}</span>
            </div>

            {product && (
              <div className="bp-split">
                <span>Product</span>
                <strong>{product.brand} — {product.title}</strong>
              </div>
            )}

            <p className="bp-quote">{activeLead.note || 'Registered early interest.'}</p>

            <label className="bp-field" style={{ marginTop: 14 }}>
              Update lead stage
              <select
                value={status}
                onChange={async (e) => {
                  const next = e.target.value
                  await updateLeadStatus(activeLead.id, next)
                  setActiveLead((prev) => (prev ? { ...prev, status: next } : null))
                }}
              >
                {LEAD_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </label>

            <div className="bp-btns bp-form-actions">
              <button type="button" className="bp-btn primary" onClick={() => setActiveLead(null)}>
                Done
              </button>
            </div>
          </BrandModal>
        )
      })()}
    </div>
  )
}
