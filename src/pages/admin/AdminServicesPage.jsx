import { Briefcase, Save, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { EmptyState } from '../../components/common/EmptyState'
import { useServices } from '../../hooks/useServices'
import { ENQUIRY_STATUSES } from '../../utils/servicesConstants'

export function AdminServicesPage() {
  const { enquiries, updateEnquiry } = useServices()
  const [drafts, setDrafts] = useState({})
  const [savingId, setSavingId] = useState(null)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [roleFilter, setRoleFilter] = useState('all')

  const getDraft = (item) =>
    drafts[item.id] || {
      status: item.status,
      quoteAmount: item.quoteAmount ?? '',
      quoteSummary: item.quoteSummary || '',
    }

  const setField = (id, item, key, value) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...getDraft(item), [key]: value },
    }))
  }

  const handleSave = async (item) => {
    setSavingId(item.id)
    try {
      await updateEnquiry(item.id, getDraft(item))
    } finally {
      setSavingId(null)
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return enquiries.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false
      if (roleFilter !== 'all' && (item.userRole || 'guest') !== roleFilter) return false
      if (!q) return true
      return `${item.serviceTitle} ${item.name} ${item.email} ${item.businessName || ''} ${item.message}`
        .toLowerCase()
        .includes(q)
    })
  }, [enquiries, query, statusFilter, roleFilter])

  const reqCount = enquiries.filter((e) => e.status === 'Requested').length
  const quotedCount = enquiries.filter((e) => e.status === 'Quoted').length
  const doneCount = enquiries.filter((e) => e.status === 'Completed').length

  return (
    <div className="anim-in">
      <div className="dash-header">
        <div>
          <h1>Service Enquiries</h1>
          <p>Manage incoming quote requests from Brands, Customers, and visitors.</p>
        </div>
        <div className="search-box" style={{ width: 250 }}>
          <Search size={15} className="search-box-icon" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search service, name, email…"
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

      <section className="stats-grid" aria-label="Service enquiries KPIs">
        <div className="stat-card">
          <span>Total Enquiries</span>
          <strong>{enquiries.length}</strong>
        </div>
        <div className="stat-card">
          <span>Awaiting Quote</span>
          <strong>{reqCount}</strong>
        </div>
        <div className="stat-card">
          <span>Quoted</span>
          <strong>{quotedCount}</strong>
        </div>
        <div className="stat-card">
          <span>Completed</span>
          <strong>{doneCount}</strong>
        </div>
      </section>

      <div className="portal-filter-bar" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {['All', ...ENQUIRY_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              className="topic-chip"
              aria-pressed={statusFilter === st}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>
        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          style={{ padding: '7px 12px', fontSize: 13.5, borderRadius: 99 }}
        >
          <option value="all">All roles</option>
          <option value="brand">Brand</option>
          <option value="customer">Customer</option>
          <option value="guest">Visitor</option>
        </select>
      </div>

      {filtered.length > 0 ? (
        <div className="stack-list">
          {filtered.map((item) => {
            const d = getDraft(item)
            return (
              <article key={item.id} className="dash-card" style={{ display: 'grid', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <h3>{item.serviceTitle}</h3>
                      <span className="badge badge-neutral" style={{ textTransform: 'uppercase' }}>
                        {item.userRole}
                      </span>
                      <span className={`badge ${item.status === 'Completed' ? 'badge-green' : item.status === 'Requested' ? 'badge-amber' : 'badge-neutral'}`}>
                        {item.status}
                      </span>
                    </div>
                    <p style={{ fontSize: 13.5, marginTop: 2 }}>
                      {item.name} · {item.email}
                      {item.businessName ? ` · ${item.businessName}` : ''} · {item.timeline}
                    </p>
                  </div>
                </div>

                <p style={{ fontSize: 14.5, color: 'var(--ink-soft)' }}>{item.message}</p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, paddingTop: 10, borderTop: '1px solid var(--line)' }}>
                  <select
                    aria-label="Status"
                    value={d.status}
                    onChange={(e) => setField(item.id, item, 'status', e.target.value)}
                  >
                    {ENQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0}
                    placeholder="Quote amount (₹)"
                    value={d.quoteAmount}
                    onChange={(e) => setField(item.id, item, 'quoteAmount', e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Quote summary / note"
                    value={d.quoteSummary}
                    onChange={(e) => setField(item.id, item, 'quoteSummary', e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={savingId === item.id}
                    onClick={() => handleSave(item)}
                  >
                    <Save size={14} aria-hidden="true" />
                    {savingId === item.id ? 'Saving…' : 'Update'}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <EmptyState
          icon={Briefcase}
          title="No matching enquiries"
          description="Quote requests submitted from /services or inside Brand/Customer portals appear here."
        />
      )}
    </div>
  )
}
