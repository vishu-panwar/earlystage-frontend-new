import { Coins, RefreshCw, Search, Wallet, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { fetchAdminWalletsApi } from '../../api/adminApi'
import { adjustAdminWalletApi } from '../../api/adminProApi'
import { EmptyState } from '../../components/common/EmptyState'
import { useMarketplace } from '../../hooks/useMarketplace'

const TXN_TYPES = ['all', 'TOPUP', 'BID_LOCK', 'BID_RELEASED', 'BID_CONSUMED', 'ADMIN_ADJUST']

export function AdminWalletsPage() {
  const { showToast } = useMarketplace()
  const [data, setData] = useState({ summary: { circulating: 0, locked: 0, byType: {} }, wallets: [], transactions: [] })
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [txnType, setTxnType] = useState('all')
  const [adjusting, setAdjusting] = useState(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetchAdminWalletsApi({ q: query.trim(), type: txnType })
      setData(res)
    } catch {
      // ignore transient error
    } finally {
      setLoading(false)
    }
  }, [query, txnType])

  useEffect(() => {
    const timer = window.setTimeout(load, 180)
    return () => window.clearTimeout(timer)
  }, [load])

  const submitAdjust = async (e) => {
    e.preventDefault()
    if (!adjusting?.userId) return
    setSaving(true)
    try {
      await adjustAdminWalletApi(adjusting.userId, {
        direction: adjusting.direction,
        amount: Number(adjusting.amount),
        reason: adjusting.reason.trim(),
      })
      showToast('Token wallet adjusted and logged to DPDP audit trail.', 'success')
      setAdjusting(null)
      load()
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not adjust wallet.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const byType = data.summary?.byType || {}

  return (
    <div className="anim-in">
      <div className="dash-header">
        <div>
          <h1>Token Wallets &amp; Ledger</h1>
          <p>Monitor EarlyStage bidding tokens (₹1 = 1 TKN), escrow balances, top-ups, consumed wins, and manual adjustments.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-sm"
            disabled={!data.wallets.length}
            onClick={() =>
              setAdjusting({
                userId: data.wallets[0]?.id || '',
                direction: 'credit',
                amount: 100,
                reason: '',
              })
            }
          >
            <Coins size={14} aria-hidden="true" />
            Adjust tokens
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={load}>
            <RefreshCw size={14} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>

      <section className="stats-grid" aria-label="Token economy KPIs">
        <div className="stat-card">
          <span>Available Balance (TKN)</span>
          <strong className="mono-num">{Number(data.summary?.circulating || 0).toLocaleString('en-IN')}</strong>
        </div>
        <div className="stat-card">
          <span>Locked in Escrow (TKN)</span>
          <strong className="mono-num">{Number(data.summary?.locked || 0).toLocaleString('en-IN')}</strong>
        </div>
        <div className="stat-card">
          <span>Total Top-ups (TKN)</span>
          <strong className="mono-num">{Number(byType.TOPUP?.total || 0).toLocaleString('en-IN')}</strong>
        </div>
        <div className="stat-card">
          <span>Consumed / Expired (TKN)</span>
          <strong className="mono-num">{Number(byType.BID_CONSUMED?.total || 0).toLocaleString('en-IN')}</strong>
        </div>
      </section>

      <div className="dash-grid-2">
        <section className="dash-card">
          <div className="dash-card-head" style={{ flexWrap: 'wrap', gap: 10 }}>
            <h2>Brand Wallets ({data.wallets.length})</h2>
            <div className="search-box" style={{ width: 210 }}>
              <Search size={14} className="search-box-icon" aria-hidden="true" />
              <input
                type="search"
                placeholder="Search brand…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button type="button" className="search-clear-btn" aria-label="Clear search" onClick={() => setQuery('')}>
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <p style={{ fontSize: 14, color: 'var(--gray)' }}>Loading wallets…</p>
          ) : data.wallets.length === 0 ? (
            <EmptyState icon={Wallet} title="No wallets found" description="Brand accounts with tokens appear here." />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Account</th>
                    <th>Role</th>
                    <th>Available</th>
                    <th>Locked</th>
                  </tr>
                </thead>
                <tbody>
                  {data.wallets.map((w) => (
                    <tr key={w.id}>
                      <td>
                        <strong>{w.name}</strong>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{w.maskedEmail}</div>
                      </td>
                      <td>
                        <span className="badge badge-neutral" style={{ textTransform: 'uppercase' }}>{w.role}</span>
                      </td>
                      <td className="mono-num"><strong>{w.tokenBalance.toLocaleString('en-IN')}</strong></td>
                      <td className="mono-num">{w.lockedTokens.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="dash-card">
          <div className="dash-card-head" style={{ flexWrap: 'wrap', gap: 10 }}>
            <h2>Transaction Ledger</h2>
            <select
              aria-label="Filter transaction type"
              value={txnType}
              onChange={(e) => setTxnType(e.target.value)}
              style={{ padding: '6px 10px', fontSize: 12.5, borderRadius: 99 }}
            >
              {TXN_TYPES.map((t) => (
                <option key={t} value={t}>{t === 'all' ? 'All types' : t}</option>
              ))}
            </select>
          </div>

          {data.transactions.length === 0 ? (
            <p style={{ fontSize: 14, color: 'var(--gray)' }}>No token transactions recorded yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: 8 }}>
              {data.transactions.map((tx) => (
                <div
                  key={tx.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--paper)',
                    border: '1px solid var(--line)',
                    fontSize: 12.5,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span className={`badge ${tx.type === 'TOPUP' || tx.type === 'BID_RELEASED' ? 'badge-green' : tx.type === 'BID_CONSUMED' ? 'badge-red' : 'badge-amber'}`} style={{ fontSize: 10.5 }}>
                      {tx.type}
                    </span>
                    <strong className="mono-num">
                      {tx.amount > 0 ? `+${tx.amount}` : tx.amount} TKN
                    </strong>
                  </div>
                  <div style={{ marginTop: 4, color: 'var(--ink)' }}>{tx.description}</div>
                  <div style={{ color: 'var(--muted)', fontSize: 11.5, marginTop: 2 }}>
                    {tx.txnCode} · {tx.ownerLabel} ·{' '}
                    {tx.createdAtMs ? new Date(tx.createdAtMs).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }) : ''}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {adjusting && (
        <div className="ap-modal-backdrop" onClick={() => setAdjusting(null)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Adjust token wallet">
            <div className="ap-modal-head">
              <h2>Manual token adjustment</h2>
              <button type="button" className="ap-icon-btn" onClick={() => setAdjusting(null)} aria-label="Close"><X size={16} /></button>
            </div>
            <form className="ap-form" onSubmit={submitAdjust}>
              <div className="ap-field">
                <label>Account</label>
                <select required value={adjusting.userId} onChange={(e) => setAdjusting((p) => ({ ...p, userId: e.target.value }))}>
                  {data.wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.tokenBalance.toLocaleString('en-IN')} TKN)
                    </option>
                  ))}
                </select>
              </div>
              <div className="ap-dual">
                <div className="ap-field">
                  <label>Type</label>
                  <select value={adjusting.direction} onChange={(e) => setAdjusting((p) => ({ ...p, direction: e.target.value }))}>
                    <option value="credit">Credit (+ TKN)</option>
                    <option value="debit">Debit (- TKN)</option>
                  </select>
                </div>
                <div className="ap-field">
                  <label>Amount (TKN)</label>
                  <input type="number" min={1} max={1000000} required value={adjusting.amount} onChange={(e) => setAdjusting((p) => ({ ...p, amount: e.target.value }))} />
                </div>
              </div>
              <div className="ap-field">
                <label>Audit reason (required, 5+ characters)</label>
                <input required minLength={5} placeholder="e.g. Manual reconciliation for failed bid release" value={adjusting.reason} onChange={(e) => setAdjusting((p) => ({ ...p, reason: e.target.value }))} />
              </div>
              <div className="ap-actions" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="ap-btn" onClick={() => setAdjusting(null)}>Cancel</button>
                <button type="submit" className="ap-btn ap-btn-primary" disabled={saving}>Apply adjustment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
