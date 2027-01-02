import { Crown, RefreshCw, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { fetchAdminAuctionApi } from '../../api/adminApi'
import { fetchAdminSiteApi, updateAdminAuctionRulesApi } from '../../api/adminProApi'
import { useMarketplace } from '../../hooks/useMarketplace'
import { formatMoney } from '../../utils/helpers'

export function AdminAuctionPage() {
  const { showToast } = useMarketplace()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [rulesModal, setRulesModal] = useState(false)
  const [rules, setRules] = useState({ slots: 20, startHour: 9, endHour: 16, paused: false, reason: '' })
  const [savingRules, setSavingRules] = useState(false)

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

  const openRules = async () => {
    try {
      const site = await fetchAdminSiteApi()
      if (site?.auctionRules) {
        setRules({ ...site.auctionRules, reason: '' })
      }
    } catch {
      // use defaults
    }
    setRulesModal(true)
  }

  const saveRules = async (e) => {
    e.preventDefault()
    setSavingRules(true)
    try {
      const res = await updateAdminAuctionRulesApi(rules)
      setRules((p) => ({ ...p, ...res.auctionRules, reason: '' }))
      setRulesModal(false)
      showToast('Auction rules saved to MongoDB.', 'success')
      load()
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update auction rules.', 'error')
    } finally {
      setSavingRules(false)
    }
  }

  const standings = data?.standings || []
  const bids = data?.bids || []

  return (
    <div className="anim-in">
      <div className="dash-header">
        <div>
          <h1>Daily Auction Monitor</h1>
          <p>Inspect today’s 9 AM – 4 PM IST top {rules.slots || 20} leaderboard, escrowed tokens, and complete bid ledger.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className={`badge ${data?.window?.open ? 'badge-green' : 'badge-amber'}`}>
            {data?.window?.open ? 'Bidding Open (IST)' : 'Window Closed'}
          </span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={openRules}>
            <SlidersHorizontal size={14} aria-hidden="true" />
            Auction rules
          </button>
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

      {rulesModal && (
        <div className="ap-modal-backdrop" onClick={() => setRulesModal(false)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Auction rules">
            <div className="ap-modal-head">
              <h2>Auction rules</h2>
              <button type="button" className="ap-icon-btn" onClick={() => setRulesModal(false)} aria-label="Close"><X size={16} /></button>
            </div>
            <form className="ap-form" onSubmit={saveRules}>
              <div className="ap-dual">
                <div className="ap-field">
                  <label>Winning slots</label>
                  <input type="number" min={1} max={50} required value={rules.slots} onChange={(e) => setRules((p) => ({ ...p, slots: Number(e.target.value) }))} />
                </div>
                <div className="ap-field">
                  <label>Start hour (IST, 0–22)</label>
                  <input type="number" min={0} max={22} required value={rules.startHour} onChange={(e) => setRules((p) => ({ ...p, startHour: Number(e.target.value) }))} />
                </div>
              </div>
              <div className="ap-field">
                <label>End hour (IST, 1–23)</label>
                <input type="number" min={1} max={23} required value={rules.endHour} onChange={(e) => setRules((p) => ({ ...p, endHour: Number(e.target.value) }))} />
              </div>
              <label className="ap-toggle-row">
                <span>
                  <strong>Pause auction clock</strong>
                  <small>Flags auction round as temporarily paused in Admin config</small>
                </span>
                <span className="ap-switch">
                  <input type="checkbox" checked={Boolean(rules.paused)} onChange={(e) => setRules((p) => ({ ...p, paused: e.target.checked }))} />
                  <i />
                </span>
              </label>
              <div className="ap-field">
                <label>Audit reason</label>
                <input placeholder="e.g. Adjusted slots for festive showcase" value={rules.reason} onChange={(e) => setRules((p) => ({ ...p, reason: e.target.value }))} />
              </div>
              <div className="ap-actions" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="ap-btn" onClick={() => setRulesModal(false)}>Cancel</button>
                <button type="submit" className="ap-btn ap-btn-primary" disabled={savingRules}>Save rules</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
