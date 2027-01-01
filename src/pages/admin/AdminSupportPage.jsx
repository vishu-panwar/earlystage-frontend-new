import { Headset, Search, SendHorizontal } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supportApi } from '../../api/supportApi'
import { useMarketplace } from '../../hooks/useMarketplace'

const STATUS_OPTS = ['Open', 'In review', 'Escalated', 'Closed']

export function AdminSupportPage() {
  const { showToast } = useMarketplace()
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [kind, setKind] = useState('all')
  const [status, setStatus] = useState('all')
  const [q, setQ] = useState('')
  const [replyMap, setReplyMap] = useState({})
  const [savingId, setSavingId] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await supportApi.adminList({ kind, status, q: q.trim() || undefined })
      setTickets(res.tickets || [])
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not load support tickets.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    supportApi
      .adminList({ kind, status, q: q.trim() || undefined })
      .then((res) => {
        if (active) setTickets(res.tickets || [])
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [kind, status, q])

  const updateTicket = async (t, nextStatus) => {
    setSavingId(t.id)
    try {
      const res = await supportApi.adminUpdate(t.id, {
        status: nextStatus,
        reply: (replyMap[t.id] || '').trim() || undefined,
      })
      setTickets((prev) => prev.map((row) => (row.id === t.id ? res.ticket : row)))
      setReplyMap((prev) => ({ ...prev, [t.id]: '' }))
      showToast(`Updated ${t.ticketCode} (${nextStatus}).`, 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update ticket.', 'error')
    } finally {
      setSavingId('')
    }
  }

  return (
    <div className="anim-in">
      <div className="dash-header">
        <div>
          <h1>Support Tickets &amp; Grievances</h1>
          <p>Respond to customer/brand contact requests and formal Grievance Officer escalations.</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={load}>
          Refresh
        </button>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid var(--line)', borderRadius: 99, padding: '0 14px', minWidth: 230 }}>
          <Search size={15} color="var(--muted)" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search ID, name, subject…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ border: 'none', outline: 'none', background: 'transparent', padding: '9px 0', width: '100%' }}
          />
        </div>
        <select value={kind} onChange={(e) => setKind(e.target.value)} style={{ borderRadius: 99, padding: '8px 14px' }}>
          <option value="all">All types</option>
          <option value="support">Support</option>
          <option value="grievance">Grievance</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ borderRadius: 99, padding: '8px 14px' }}>
          <option value="all">All statuses</option>
          {STATUS_OPTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="dash-card" style={{ height: 180, opacity: 0.6 }} />
      ) : tickets.length === 0 ? (
        <div className="dash-card" style={{ textAlign: 'center', padding: 42 }}>
          <Headset size={28} color="var(--blue)" style={{ margin: '0 auto 10px' }} aria-hidden="true" />
          <h3>No tickets match this filter</h3>
          <p style={{ color: 'var(--gray)', marginTop: 4 }}>New requests submitted on /contact appear here live.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {tickets.map((t) => (
            <article key={t.id} className="dash-card" style={{ display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <strong>{t.ticketCode}</strong>
                    <span className={`badge ${t.kind === 'grievance' ? 'badge-amber' : ''}`}>
                      {t.kind === 'grievance' ? 'Grievance' : 'Support'}
                    </span>
                    <span className={`badge ${t.status === 'Closed' ? 'badge-neutral' : t.status === 'Escalated' ? 'badge-amber' : 'badge-green'}`}>
                      {t.status}
                    </span>
                  </div>
                  <h3 style={{ marginTop: 6 }}>{t.title}</h3>
                  <p style={{ fontSize: 13, color: 'var(--gray)' }}>
                    {t.name} ({t.maskedEmail}) · {t.role} · {t.category}
                    {t.ref ? ` · Ref: ${t.ref}` : ''}
                  </p>
                </div>
                <select
                  aria-label={`Status for ${t.ticketCode}`}
                  value={t.status}
                  disabled={savingId === t.id}
                  onChange={(e) => updateTicket(t, e.target.value)}
                  style={{ borderRadius: 10, padding: '6px 10px', fontSize: 13 }}
                >
                  {STATUS_OPTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <p style={{ fontSize: 14, background: '#f7f8fb', padding: 12, borderRadius: 10, whiteSpace: 'pre-wrap' }}>
                {t.body}
              </p>

              {(t.files || []).length > 0 && (
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  {t.files.map((f) => (
                    <a
                      key={f.index}
                      href={supportApi.attachmentUrl(t.ticketCode, f.index)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: 13, color: 'var(--blue)' }}
                    >
                      Download: {f.name}
                    </a>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input
                  placeholder="Write a reply (updates ticket timeline & sets In review)…"
                  value={replyMap[t.id] || ''}
                  onChange={(e) => setReplyMap((m) => ({ ...m, [t.id]: e.target.value }))}
                  style={{ flex: 1, minWidth: 220 }}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={savingId === t.id || !(replyMap[t.id] || '').trim()}
                  onClick={() => updateTicket(t, t.status === 'Open' ? 'In review' : t.status)}
                >
                  <SendHorizontal size={14} aria-hidden="true" />
                  Send reply
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
