import { BarChart3, CalendarDays, Download, IndianRupee, RotateCcw, ShoppingBag, TrendingUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { downloadCsvFile, fetchAdminAnalyticsApi } from '../../api/adminProApi'
import { formatMoney } from '../../utils/helpers'

export function AdminAnalyticsPage() {
  const { refreshTick } = useOutletContext() || {}
  const [period, setPeriod] = useState(30)
  const [data, setData] = useState(null)
  const [loadedKey, setLoadedKey] = useState('')
  const [error, setError] = useState('')

  const reqKey = `${period}-${refreshTick || 0}`
  const loading = loadedKey !== reqKey

  useEffect(() => {
    let active = true
    fetchAdminAnalyticsApi(period)
      .then((res) => {
        if (!active) return
        setData(res)
        setError('')
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.error || 'Could not load analytics report.')
      })
      .finally(() => {
        if (active) setLoadedKey(reqKey)
      })
    return () => {
      active = false
    }
  }, [period, reqKey])

  const t = data?.totals || { GMV: 0, Orders: 0, Users: 0, Billing: 0, Refunds: 0 }
  const series = data?.current || []
  const topBrands = data?.topBrands || []

  const exportDaily = () => {
    downloadCsvFile(
      `earlystage-analytics-${period}d.csv`,
      ['Date', 'GMV (INR)', 'Orders', 'Refunds (INR)', 'Billing (INR)', 'New Users'],
      series.map((r) => [r.label, r.GMV, r.Orders, r.Refunds, r.Billing, r.Users])
    )
  }

  return (
    <div className="anim-in">
      <div className="ap-page-head">
        <div>
          <h1>Analytics &amp; Reports</h1>
          <p>Net sales, refunds, average order value, top-performing brands, and downloadable CSV reports.</p>
        </div>
        <div className="ap-actions">
          <label className="ap-btn" style={{ padding: '0 10px' }}>
            <CalendarDays size={15} aria-hidden="true" />
            <select
              value={period}
              onChange={(e) => setPeriod(Number(e.target.value))}
              aria-label="Reporting period"
              style={{ border: 0, background: 'transparent', fontWeight: 680, outline: 'none' }}
            >
              <option value={7}>Last 7 days</option>
              <option value={14}>Last 14 days</option>
              <option value={30}>Last 30 days</option>
            </select>
          </label>
          <button type="button" className="ap-btn ap-btn-primary" onClick={exportDaily} disabled={!series.length}>
            <Download size={15} aria-hidden="true" /> Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            marginBottom: 16,
            padding: '12px 16px',
            borderRadius: 12,
            background: '#fef0ee',
            border: '1px solid #fecdca',
            color: '#b42318',
            fontSize: 13,
            fontWeight: 620,
          }}
        >
          {error}
        </div>
      )}

      <section className="ap-metrics-grid">
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph blue"><IndianRupee size={16} /></span>Net sales</span>
          <strong className="ap-metric-val">{formatMoney(data?.netSales || 0)}</strong>
          <small style={{ color: 'var(--ap-muted)' }}>GMV minus refunded returns</small>
        </div>
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph green"><ShoppingBag size={16} /></span>Total orders</span>
          <strong className="ap-metric-val">{t.Orders}</strong>
          <small style={{ color: 'var(--ap-muted)' }}>Avg value {formatMoney(data?.avgOrderValue || 0)}</small>
        </div>
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph red"><RotateCcw size={16} /></span>Refunds issued</span>
          <strong className="ap-metric-val">{formatMoney(t.Refunds || 0)}</strong>
          <small style={{ color: 'var(--ap-muted)' }}>0% platform commission</small>
        </div>
        <div className="ap-metric-card">
          <span className="ap-metric-top"><span className="ap-glyph violet"><TrendingUp size={16} /></span>Subscriptions billed</span>
          <strong className="ap-metric-val">{formatMoney(t.Billing || 0)}</strong>
          <small style={{ color: 'var(--ap-muted)' }}>{t.Users} new/active users</small>
        </div>
      </section>

      <div className="ap-grid-2">
        <section className="ap-card">
          <div className="ap-card-head">
            <h2><BarChart3 size={17} color="var(--ap-blue)" /> Top brands ({period}d)</h2>
          </div>
          {loading ? (
            <p style={{ color: 'var(--ap-muted)' }}>Loading brand report…</p>
          ) : topBrands.length === 0 ? (
            <p style={{ color: 'var(--ap-muted)' }}>No completed non-cancelled orders in this period yet.</p>
          ) : (
            <div className="ap-table-wrap">
              <table className="ap-table">
                <thead>
                  <tr>
                    <th>Brand</th>
                    <th>Orders</th>
                    <th>GMV</th>
                  </tr>
                </thead>
                <tbody>
                  {topBrands.map((b) => (
                    <tr key={b.brand}>
                      <td><strong>{b.brand}</strong></td>
                      <td>{b.orders}</td>
                      <td><strong>{formatMoney(b.gmv)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="ap-card">
          <div className="ap-card-head">
            <h2>Daily ledger breakdown</h2>
          </div>
          <div className="ap-table-wrap" style={{ maxHeight: 380, overflowY: 'auto' }}>
            <table className="ap-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>GMV</th>
                  <th>Orders</th>
                  <th>Refunds</th>
                </tr>
              </thead>
              <tbody>
                {[...series].reverse().map((r) => (
                  <tr key={r.key}>
                    <td>{r.label}</td>
                    <td><strong>{formatMoney(r.GMV)}</strong></td>
                    <td>{r.Orders}</td>
                    <td>{formatMoney(r.Refunds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}
