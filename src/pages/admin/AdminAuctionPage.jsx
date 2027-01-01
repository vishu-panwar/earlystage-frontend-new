import { Crown, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { fetchAdminAuctionApi } from '../../api/adminApi'
import { formatMoney } from '../../utils/helpers'

export function AdminAuctionPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    fetchAdminAuctionApi()
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    fetchAdminAuctionApi()
      .then((res) => {
        if (active) setData(res)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const standings = data?.standings || []
  const bids = data?.bids || []

  return (
    <div className="anim-in">
      <div className="dash-header">
        <div>
          <h1>Daily Auction Monitor</h1>
          <p>Inspect today’s 9 AM – 4 PM IST top 20 leaderboard, escrowed tokens, and complete bid ledger.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className={`badge ${data?.window?.open ? 'badge-green' : 'badge-amber'}`}>
            {data?.window?.open ? 'Bidding Open (IST)' : 'Window Closed'}
          </span>
          <button type="button" className="btn btn-secondary btn-sm" disabled={loading} onClick={load}>
            <RefreshCw size={14} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>

      <section className="stats-grid" aria-label="Auction KPIs">
        <div className="stat-card">
          <span>#1 King Bid</span>
          <strong className="mono-num">{formatMoney(data?.topBid || 0)}</strong>
        </div>
        <div className="stat-card">
          <span>20th Slot Cutoff</span>
          <strong className="mono-num">{formatMoney(data?.cutoffBid || 0)}</strong>
        </div>
        <div className="stat-card">
          <span>Real Bids Today</span>
          <strong>{data?.realBidsToday || 0}</strong>
        </div>
        <div className="stat-card">
          <span>Escrowed Today (TKN)</span>
          <strong className="mono-num">{Number(data?.escrowedToday || 0).toLocaleString('en-IN')}</strong>
        </div>
      </section>

      <div className="dash-grid-2">
        <section className="dash-card">
          <div className="dash-card-head">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Crown size={18} color="#9a6908" aria-hidden="true" />
              Today’s Top {data?.slots || 20} Leaderboard
            </h2>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Brand</th>
                  <th>Source</th>
                  <th>Bid (₹ / TKN)</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((row, idx) => (
                  <tr key={`${row.brand}-${idx}`}>
                    <td className="mono-num"><strong>#{idx + 1}</strong></td>
                    <td><strong>{row.brand}</strong></td>
                    <td>
                      <span className={`badge ${row.simulated ? 'badge-neutral' : 'badge-green'}`}>
                        {row.simulated ? 'Demo floor' : 'Live brand'}
                      </span>
                    </td>
                    <td className="mono-num"><strong>{formatMoney(row.amount)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="dash-card">
          <div className="dash-card-head">
            <h2>Recent Real Bid Ledger ({bids.length})</h2>
          </div>
          {bids.length === 0 ? (
            <p style={{ fontSize: 14, color: 'var(--gray)' }}>No brand bids recorded yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: 8 }}>
              {bids.map((b) => (
                <div
                  key={b.bidId}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--paper)',
                    border: '1px solid var(--line)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    fontSize: 13,
                  }}
                >
                  <div>
                    <strong>{b.brand}</strong>
                    <div style={{ color: 'var(--muted)', fontSize: 12 }}>
                      {b.placedAtMs ? new Date(b.placedAtMs).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : ''}
                      {b.tokenSettled ? ' · Settled' : ' · Escrow active'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong className="mono-num" style={{ display: 'block' }}>{formatMoney(b.amount)}</strong>
                    <span className={`badge ${b.result === 'Won' ? 'badge-green' : b.result === 'Outside top 20' ? 'badge-amber' : 'badge-neutral'}`} style={{ fontSize: 10.5 }}>
                      {b.result || 'Active'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
