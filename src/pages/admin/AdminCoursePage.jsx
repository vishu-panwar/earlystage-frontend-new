import { GraduationCap, RefreshCw, Search, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { fetchAdminCourseRequestsApi, updateAdminCourseRequestApi } from '../../api/adminApi'
import { EmptyState } from '../../components/common/EmptyState'
import { useMarketplace } from '../../hooks/useMarketplace'

const STATUSES = ['New', 'Contacted', 'Enrolled', 'Closed']

export function AdminCoursePage() {
  const { showToast } = useMarketplace()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [updatingId, setUpdatingId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchAdminCourseRequestsApi({
        q: query.trim(),
        status: statusFilter,
        type: typeFilter,
      })
      setRequests(data.requests || [])
    } catch {
      showToast('Could not load course requests.', 'error')
    } finally {
      setLoading(false)
    }
  }, [query, statusFilter, typeFilter, showToast])

  useEffect(() => {
    const timer = window.setTimeout(load, 180)
    return () => window.clearTimeout(timer)
  }, [load])

  const handleStatus = async (id, nextStatus) => {
    setUpdatingId(id)
    try {
      const updated = await updateAdminCourseRequestApi(id, nextStatus)
      setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)))
      showToast(`Course request updated to ${nextStatus}.`, 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update request.', 'error')
    } finally {
      setUpdatingId(null)
    }
  }

  const newCount = requests.filter((r) => r.status === 'New').length
  const enrolledCount = requests.filter((r) => r.status === 'Enrolled').length

  return (
    <div className="anim-in">
      <div className="dash-header">
        <div>
          <h1>Startup Course Requests</h1>
          <p>Manage enrolments, incubation applications, and questions submitted from the Startup Course page.</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={load}>
          <RefreshCw size={14} aria-hidden="true" />
          Refresh
        </button>
      </div>

      <section className="stats-grid" aria-label="Course request KPIs">
        <div className="stat-card">
          <span>Total Requests</span>
          <strong>{requests.length}</strong>
        </div>
        <div className="stat-card">
          <span>New / Pending</span>
          <strong>{newCount}</strong>
        </div>
        <div className="stat-card">
          <span>Enrolled</span>
          <strong>{enrolledCount}</strong>
        </div>
        <div className="stat-card">
          <span>Incubation Leads</span>
          <strong>{requests.filter((r) => r.incubation).length}</strong>
        </div>
      </section>

      <div className="portal-filter-bar" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {['all', ...STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              className="topic-chip"
              aria-pressed={statusFilter === st}
              onClick={() => setStatusFilter(st)}
            >
              {st === 'all' ? 'All' : st}
            </button>
          ))}
          <select
            aria-label="Filter type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            style={{ padding: '7px 12px', fontSize: 13.5, borderRadius: 99 }}
          >
            <option value="all">All types</option>
            <option value="enrolment">Enrolment</option>
            <option value="incubation">Incubation</option>
            <option value="both">Both</option>
            <option value="question">Question</option>
          </select>
        </div>

        <div className="search-box" style={{ width: 240 }}>
          <Search size={15} className="search-box-icon" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search ref, name, stage…"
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
          <p style={{ fontSize: 14, color: 'var(--gray)' }}>Loading course requests…</p>
        ) : requests.length === 0 ? (
          <EmptyState
            icon={GraduationCap}
            title="No course requests found"
            description="Submissions from /course appear here automatically."
          />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Ref</th>
                  <th>Applicant</th>
                  <th>Type / Stage</th>
                  <th>Message</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td className="mono-num"><strong>{r.ref}</strong></td>
                    <td>
                      <strong>{r.name}</strong>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{r.maskedEmail}</div>
                    </td>
                    <td>
                      <span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>
                        {r.type}
                      </span>
                      <div style={{ fontSize: 12, color: 'var(--gray)', marginTop: 2 }}>
                        {r.stage || 'Stage not specified'}
                      </div>
                    </td>
                    <td style={{ maxWidth: 280, fontSize: 13, color: 'var(--ink-soft)' }}>
                      {r.message || '—'}
                    </td>
                    <td>
                      <select
                        aria-label={`Update status for ${r.ref}`}
                        value={r.status}
                        disabled={updatingId === r.id}
                        onChange={(e) => handleStatus(r.id, e.target.value)}
                        style={{ padding: '6px 10px', fontSize: 13, borderRadius: 8 }}
                      >
                        {STATUSES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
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
