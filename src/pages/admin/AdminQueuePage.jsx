import { Check, Layers, Search, Shield, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { runAdminBulkActionApi } from '../../api/adminProApi'
import { EmptyState } from '../../components/common/EmptyState'
import { useMarketplace } from '../../hooks/useMarketplace'
import { formatMoney } from '../../utils/helpers'

const STATUS_TABS = ['All', 'Live', 'Eligible', 'Pending', 'Declined', 'Archived']

export function AdminQueuePage({ mode = 'queue' }) {
  const { applications, activeDrops, archivedDrops, reviewApplication, deleteApplication, openConfirm, syncFromBackend, showToast } =
    useMarketplace()
  const [notes, setNotes] = useState({})
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [bulkBusy, setBulkBusy] = useState(false)

  const baseItems = useMemo(() => {
    if (mode === 'queue') {
      return applications.filter((a) => a.status === 'Pending')
    }
    const map = new Map()
    for (const item of [...applications, ...activeDrops, ...archivedDrops]) {
      map.set(String(item.id), item)
    }
    return [...map.values()]
  }, [mode, applications, activeDrops, archivedDrops])

  const items = useMemo(() => {
    const q = query.trim().toLowerCase()
    return baseItems.filter((app) => {
      if (mode === 'all' && statusFilter !== 'All' && app.status !== statusFilter) return false
      if (!q) return true
      return `${app.brand} ${app.title} ${app.city} ${app.category}`.toLowerCase().includes(q)
    })
  }, [baseItems, mode, statusFilter, query])

  const handleBulkAction = (action) => {
    const ids = items.filter((a) => !a.demo && a.id).map((a) => a.id)
    if (!ids.length) return
    openConfirm({
      title: `Bulk ${action} (${ids.length} items)?`,
      message: `Applies "${action}" to all ${ids.length} currently filtered non-demo listings.`,
      confirmLabel: `Apply ${action}`,
      danger: action === 'Decline' || action === 'Archive',
      onConfirm: async () => {
        setBulkBusy(true)
        try {
          const res = await runAdminBulkActionApi({
            section: mode === 'queue' ? 'moderation' : 'listings',
            action,
            ids,
            reason: `Bulk ${action} via Admin Pro ${mode === 'queue' ? 'Moderation Queue' : 'All Listings'}`,
          })
          showToast(`Updated ${res.modified} listing(s).`, 'success')
          if (typeof syncFromBackend === 'function') await syncFromBackend()
        } catch (err) {
          showToast(err.response?.data?.error || 'Bulk update failed.', 'error')
        } finally {
          setBulkBusy(false)
        }
      },
    })
  }

  return (
    <div className="anim-in">
      <div className="dash-header">
        <div>
          <h1>{mode === 'queue' ? 'Moderation Queue' : 'All Listings'}</h1>
          <p>
            {mode === 'queue'
              ? 'Approve or decline newly submitted brand pages before they enter the daily auction.'
              : 'Search, filter, preview, and moderate the entire EarlyStage listing inventory in MongoDB.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {items.length > 1 && mode === 'queue' && (
            <button type="button" className="btn btn-sm" disabled={bulkBusy} onClick={() => handleBulkAction('Approve')}>
              <Layers size={14} aria-hidden="true" /> Bulk Approve ({items.length})
            </button>
          )}
          {items.length > 1 && mode === 'all' && (
            <button type="button" className="btn btn-secondary btn-sm" disabled={bulkBusy} onClick={() => handleBulkAction('Archive')}>
              <Layers size={14} aria-hidden="true" /> Bulk Archive ({items.length})
            </button>
          )}
          <div className="search-box" style={{ width: 250 }}>
          <Search size={15} className="search-box-icon" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search brand, city, category…"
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
      </div>

      {mode === 'all' && (
        <div className="portal-filter-bar">
          {STATUS_TABS.map((st) => {
            const count =
              st === 'All'
                ? baseItems.length
                : baseItems.filter((x) => x.status === st).length
            return (
              <button
                key={st}
                type="button"
                className="topic-chip"
                aria-pressed={statusFilter === st}
                onClick={() => setStatusFilter(st)}
              >
                {st} ({count})
              </button>
            )
          })}
        </div>
      )}

      {items.length > 0 ? (
        <div className="stack-list">
          {items.map((app) => (
            <article key={`${app.id}-${app.status}`} className="listing-row-card">
              <div style={{ flex: 1, minWidth: 240 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <h3>{app.brand}</h3>
                  <span
                    className={`badge ${
                      app.status === 'Live'
                        ? 'badge-green'
                        : app.status === 'Eligible'
                          ? 'badge-amber'
                          : app.status === 'Declined'
                            ? 'badge-red'
                            : 'badge-neutral'
                    }`}
                  >
                    {app.status}
                  </span>
                  {app.demo && <span className="badge badge-neutral">Seeded Demo</span>}
                </div>
                <div className="listing-row-meta">
                  <span>{app.title}</span>
                  <span>· {app.category}</span>
                  <span>· {app.city}</span>
                  <span>· {formatMoney(app.price)}</span>
                  {app.status === 'Live' && <span>· {app.days}d left</span>}
                </div>
                {mode === 'queue' && (
                  <>
                    <p style={{ marginTop: 8, fontSize: 14 }}>{app.story}</p>
                    <input
                      type="text"
                      placeholder="Optional moderation note…"
                      value={notes[app.id] || ''}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [app.id]: e.target.value }))}
                      style={{ marginTop: 10, width: 'min(420px, 100%)', fontSize: 13.5, padding: '8px 12px' }}
                    />
                  </>
                )}
              </div>
              <div className="listing-row-actions">
                <Link
                  to={app.status === 'Live' ? `/product/${app.id}` : `/preview/${app.id}`}
                  className="btn btn-secondary btn-sm"
                >
                  View
                </Link>
                {mode === 'queue' && app.status === 'Pending' && (
                  <>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => reviewApplication(app.id, 'Eligible', notes[app.id])}
                    >
                      <Check size={14} aria-hidden="true" /> Approve
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => reviewApplication(app.id, 'Declined', notes[app.id])}
                    >
                      <X size={14} aria-hidden="true" /> Decline
                    </button>
                  </>
                )}
                {mode === 'all' && !app.demo && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    aria-label={`Delete ${app.brand}`}
                    onClick={() =>
                      openConfirm({
                        title: `Delete ${app.brand}?`,
                        message: 'This permanently removes this submission from MongoDB.',
                        confirmLabel: 'Delete',
                        danger: true,
                        onConfirm: () => deleteApplication(app.id),
                      })
                    }
                  >
                    <Trash2 size={14} aria-hidden="true" /> Delete
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Shield}
          title={mode === 'queue' ? 'Queue is clear' : 'No matching listings'}
          description={
            mode === 'queue'
              ? 'No pending submissions waiting for moderation right now.'
              : 'Try adjusting your search query or status filter.'
          }
        />
      )}
    </div>
  )
}
