import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Box,
  Briefcase,
  Building2,
  CalendarDays,
  ChevronRight,
  CircleCheck,
  Crown,
  Download,
  FileText,
  GraduationCap,
  Headset,
  IndianRupee,
  Package,
  Radio,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  TicketPercent,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { fetchAdminStatsApi } from '../../api/adminApi'
import { downloadCsvFile, fetchAdminAnalyticsApi } from '../../api/adminProApi'
import { useMarketplace } from '../../hooks/useMarketplace'
import { formatClockCountdown, formatMoney } from '../../utils/helpers'

const METRICS = [
  { key: 'GMV', label: 'Marketplace GMV', Icon: IndianRupee, tone: 'blue', color: '#245ff3', money: true },
  { key: 'Orders', label: 'Total orders', Icon: ShoppingBag, tone: 'green', color: '#0aaa79', money: false },
  { key: 'Users', label: 'New / active users', Icon: Users, tone: 'violet', color: '#8b5be3', money: false },
  { key: 'Billing', label: 'Total billed', Icon: ReceiptText, tone: 'gold', color: '#e99a1b', money: true },
]

function buildPath(points) {
  if (!points.length) return ''
  let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i]
    const [x0, y0] = points[i - 1]
    const dx = (x - x0) * 0.38
    d += ` C${(x0 + dx).toFixed(1)} ${y0.toFixed(1)} ${(x - dx).toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`
  }
  return d
}

function Sparkline({ vals, color, id }) {
  const safe = vals.length > 1 ? vals : [0, ...vals]
  const hi = Math.max(...safe, 1)
  const lo = Math.min(...safe, 0)
  const pts = safe.map((v, i) => [
    (i * 90) / (safe.length - 1),
    30 - ((v - lo) / Math.max(hi - lo, 1)) * 25,
  ])
  const line = buildPath(pts)
  return (
    <svg className="ap-spark" viewBox="-2 0 94 36" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`sp-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor={color} stopOpacity="0.22" />
          <stop offset="1" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
      </defs>
      <path d={`${line} L90 36 H0Z`} fill={`url(#sp-${id})`} />
      <path d={line} stroke={color} strokeWidth="2.1" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function formatDateTime(ms) {
  if (!ms) return '—'
  return new Date(ms).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function AdminOverviewPage() {
  const { adminStats: layoutStats, refreshTick } = useOutletContext() || {}
  const { now, windowInfo, applications } = useMarketplace()
  const [period, setPeriod] = useState(7)
  const [metric, setMetric] = useState('GMV')
  const [stats, setStats] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)
  const [retryTick, setRetryTick] = useState(0)
  const [dayModal, setDayModal] = useState(null)

  const countdown = formatClockCountdown(now)
  const effectiveStats = stats || layoutStats || null

  useEffect(() => {
    let active = true
    Promise.allSettled([fetchAdminStatsApi(), fetchAdminAnalyticsApi(period)])
      .then(([sRes, aRes]) => {
        if (!active) return
        const errs = []
        if (sRes.status === 'fulfilled') {
          setStats(sRes.value)
        } else {
          errs.push(sRes.reason?.response?.data?.error || 'Could not load live stats.')
        }
        if (aRes.status === 'fulfilled') {
          setAnalytics(aRes.value)
        } else {
          errs.push(aRes.reason?.response?.data?.error || 'Could not load trend analytics.')
        }
        setLoadError(errs.join(' '))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [period, refreshTick, retryTick])

  const u = effectiveStats?.users || {
    total: 0, brands: 0, customers: 0, admins: 0,
    suspended: 0, erasureRequested: 0, consentGranted: 0,
  }
  const p = effectiveStats?.platform || {
    pendingListings: 0, liveListings: 0, totalListings: 0,
    openEnquiries: 0, openGrievances: 0, auditEvents: 0,
  }
  const c = effectiveStats?.commerce || {
    totalOrders: 0, placedOrders: 0, totalGmv: 0,
    registryBrands: 0, verifiedBrands: 0, brandsWithPayment: 0, brandsWithShipping: 0,
  }
  const e = effectiveStats?.economy || {
    totalTokensCirculating: 0, totalTokensLocked: 0, activeBidsToday: 0,
    auctionOpen: false, topBidToday: 0, cutoffBidToday: 0,
  }
  const g = effectiveStats?.growth || { newCourseRequests: 0, totalLeads: 0 }
  const sys = effectiveStats?.system || null

  const currentSeries = analytics?.current || []
  const previousSeries = analytics?.previous || []
  const totals = analytics?.totals || { GMV: c.totalGmv, Orders: c.totalOrders, Users: u.total, Billing: effectiveStats?.billing?.totalBilled || 0 }
  const prevTotals = analytics?.previousTotals || { GMV: 0, Orders: 0, Users: 0, Billing: 0 }

  const activeMetricMeta = METRICS.find((m) => m.key === metric) || METRICS[0]
  const chartVals = [...currentSeries, ...previousSeries].map((d) => Number(d[metric]) || 0)
  const chartMax = Math.max(1, ...chartVals)
  const denom = Math.max(1, currentSeries.length - 1)
  const curPts = currentSeries.map((d, i) => [4 + (i * 592) / denom, 174 - (158 * (Number(d[metric]) || 0)) / chartMax])
  const prevPts = previousSeries.map((d, i) => [4 + (i * 592) / denom, 174 - (158 * (Number(d[metric]) || 0)) / chartMax])

  const formatMetricVal = (mKey, val) =>
    ['GMV', 'Billing'].includes(mKey) ? formatMoney(val || 0) : Number(val || 0).toLocaleString('en-IN')

  const pendingApps = applications.filter((a) => a.status === 'Pending').slice(0, 4)

  const exportReport = () => {
    downloadCsvFile(
      `earlystage-overview-${period}d.csv`,
      ['Date', 'GMV (INR)', 'Orders', 'Users', 'Billing (INR)', 'Refunds (INR)'],
      currentSeries.map((d) => [d.label, d.GMV, d.Orders, d.Users, d.Billing, d.Refunds])
    )
  }

  return (
    <div className="anim-in">
      {/* Header */}
      <div className="ap-page-head">
        <div>
          <h1>Admin Control Center</h1>
          <p>
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              timeZone: 'Asia/Kolkata',
            })}{' '}
            · All times in IST · 0% platform commission
          </p>
        </div>
        <div className="ap-actions">
          <label className="ap-btn" style={{ padding: '0 10px' }}>
            <CalendarDays size={15} aria-hidden="true" />
            <select
              value={period}
              onChange={(e) => setPeriod(Number(e.target.value))}
              aria-label="Report period"
              style={{ border: 0, background: 'transparent', fontWeight: 680, outline: 'none', cursor: 'pointer' }}
            >
              <option value={7}>Last 7 days</option>
              <option value={14}>Last 14 days</option>
              <option value={30}>Last 30 days</option>
            </select>
          </label>
          <button type="button" className="ap-btn ap-btn-primary" onClick={exportReport} disabled={!currentSeries.length}>
            <Download size={15} aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      {loadError && (
        <div
          role="alert"
          style={{
            marginBottom: 16,
            padding: '12px 16px',
            borderRadius: 12,
            background: '#fef0ee',
            border: '1px solid #fecdca',
            color: '#b42318',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            fontSize: 13,
            fontWeight: 620,
          }}
        >
          <span>{loadError}</span>
          <button
            type="button"
            className="ap-btn ap-btn-sm"
            onClick={() => {
              setLoading(true)
              setLoadError('')
              setRetryTick((t) => t + 1)
            }}
          >
            <RefreshCw size={13} /> Retry
          </button>
        </div>
      )}

      {/* 4 Sparkline KPI Cards */}
      <section className="ap-metrics-grid" aria-label="Trend metrics">
        {METRICS.map((m) => {
          const v = Number(totals[m.key]) || 0
          const old = Number(prevTotals[m.key]) || 0
          const delta = old ? ((v - old) * 100) / old : null
          const Icon = m.Icon
          return (
            <button
              key={m.key}
              type="button"
              className={`ap-metric-card ${metric === m.key ? 'active' : ''}`}
              onClick={() => setMetric(m.key)}
            >
              <span className="ap-metric-top">
                <span className={`ap-glyph ${m.tone}`}>
                  <Icon size={17} aria-hidden="true" />
                </span>
                {m.label}
              </span>
              <strong className="ap-metric-val">{formatMetricVal(m.key, v)}</strong>
              <span className={`ap-metric-delta ${delta !== null && delta < 0 ? 'down' : ''}`}>
                {delta === null ? (
                  'Live period'
                ) : (
                  <>
                    {delta < 0 ? <ArrowDown size={13} /> : <ArrowUp size={13} />}
                    {Math.abs(delta).toFixed(1)}%
                  </>
                )}
                <small>vs prior {period}d</small>
              </span>
              <Sparkline vals={currentSeries.map((d) => Number(d[m.key]) || 0)} color={m.color} id={m.key} />
            </button>
          )
        })}
      </section>

      {/* Quick Links */}
      <section className="ap-quick-grid">
        <Link to="/admin/coupons" className="ap-quick-card">
          <span className="ap-glyph blue"><TicketPercent size={17} /></span>
          <div className="ap-quick-meta">
            <strong>Coupons &amp; Offers</strong>
            <span>Promo codes &amp; checkout discounts</span>
          </div>
          <ChevronRight size={15} color="#768298" />
        </Link>
        <Link to="/admin/inventory" className="ap-quick-card">
          <span className="ap-glyph violet"><Box size={17} /></span>
          <div className="ap-quick-meta">
            <strong>Product Inventory</strong>
            <span>{p.liveListings} live / {p.totalListings} SKUs</span>
          </div>
          <ChevronRight size={15} color="#768298" />
        </Link>
        <Link to="/admin/returns" className="ap-quick-card">
          <span className="ap-glyph gold"><RotateCcw size={17} /></span>
          <div className="ap-quick-meta">
            <strong>Returns &amp; Refunds</strong>
            <span>{analytics?.queues?.openReturns || 0} awaiting review</span>
          </div>
          <ChevronRight size={15} color="#768298" />
        </Link>
        <Link to="/admin/wallets" className="ap-quick-card">
          <span className="ap-glyph green"><Wallet size={17} /></span>
          <div className="ap-quick-meta">
            <strong>Token Wallets</strong>
            <span>{Number(e.totalTokensCirculating).toLocaleString('en-IN')} TKN live</span>
          </div>
          <ChevronRight size={15} color="#768298" />
        </Link>
      </section>

      {/* Chart + Dark Blue Daily Auction Card */}
      <div className="ap-overview-grid">
        <section className="ap-card">
          <div className="ap-card-head">
            <h2>Marketplace trends — {activeMetricMeta.label}</h2>
            <select
              value={metric}
              onChange={(e) => setMetric(e.target.value)}
              aria-label="Chart measure"
              style={{ border: '1px solid var(--ap-line)', borderRadius: 9, padding: '6px 10px', fontSize: 12.5, fontWeight: 650 }}
            >
              {METRICS.map((m) => (
                <option key={m.key} value={m.key}>{m.label}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--ap-muted)', marginBottom: 8 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <i style={{ width: 14, height: 3, borderRadius: 9, background: '#245ff3', display: 'inline-block' }} />
              This period
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <i style={{ width: 14, height: 2, borderTop: '2px dashed #a5b5d1', display: 'inline-block' }} />
              Previous period
            </span>
          </div>
          <div className="ap-chart-wrap">
            {currentSeries.length > 0 ? (
              <>
                <svg viewBox="0 0 600 185" preserveAspectRatio="none" aria-label="Trend comparison chart">
                  <defs>
                    <linearGradient id="ap-trend-grad" x1="0" x2="0" y1="0" y2="1">
                      <stop stopColor="#2466ff" stopOpacity="0.22" />
                      <stop offset="1" stopColor="#2466ff" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  {[16, 55, 94, 133, 174].map((y) => (
                    <path key={y} d={`M0 ${y}H600`} stroke="#e7eaf0" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
                  ))}
                  <path d={buildPath(prevPts)} fill="none" stroke="#a5b5d1" strokeWidth="2" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" />
                  <path d={`${buildPath(curPts)} L596 174 H4Z`} fill="url(#ap-trend-grad)" />
                  <path d={buildPath(curPts)} fill="none" stroke="#245ff3" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  {curPts.map(([cx, cy], i) => (
                    <circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r={period > 14 ? 3 : 4.5}
                      fill="#fff"
                      stroke="#245ff3"
                      strokeWidth="2.2"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setDayModal({ cur: currentSeries[i], prev: previousSeries[i] })}
                    />
                  ))}
                </svg>
                <div className="ap-chart-labels">
                  <span>{currentSeries[0]?.label}</span>
                  <span>{currentSeries[Math.floor(currentSeries.length / 2)]?.label}</span>
                  <span>{currentSeries[currentSeries.length - 1]?.label}</span>
                </div>
              </>
            ) : (
              <div style={{ height: '100%', display: 'grid', placeItems: 'center', color: 'var(--ap-muted)' }}>
                Loading live trend analytics…
              </div>
            )}
          </div>
        </section>

        <section className="ap-auction-card">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <h2>
                <Crown size={20} color="#ffda55" aria-hidden="true" />
                Daily auction
              </h2>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 10px',
                  borderRadius: 99,
                  background: 'rgba(255,255,255,0.14)',
                  fontSize: 11.5,
                  fontWeight: 700,
                }}
              >
                <i className={`ap-sys-dot ${windowInfo.open ? '' : 'amber'}`} />
                {windowInfo.open ? 'Open now' : 'Between rounds'}
              </span>
            </div>
            <div style={{ marginTop: 18 }}>
              <small style={{ color: 'rgba(255,255,255,0.72)' }}>
                {windowInfo.open ? 'Closes in' : 'Opens in'}
              </small>
              <div className="ap-auction-timer">{countdown.full}</div>
              <small style={{ color: 'rgba(255,255,255,0.72)' }}>
                9:00 AM – 4:00 PM IST · {e.activeBidsToday} real bids today
              </small>
            </div>
          </div>

          <div>
            <div className="ap-auction-stats">
              <div>
                <small>Highest bid</small>
                <strong>{formatMoney(e.topBidToday)}</strong>
              </div>
              <div>
                <small>Slot #20 cutoff</small>
                <strong>{formatMoney(e.cutoffBidToday)}</strong>
              </div>
            </div>
            <Link to="/admin/auction" className="ap-auction-cta" style={{ width: '100%', marginTop: 14 }}>
              Open auction console <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>

      {/* Row: Moderation Queue + Needs Attention */}
      <div className="ap-grid-2">
        <section className="ap-card">
          <div className="ap-card-head">
            <h2>
              Moderation queue <span className="ap-pill gold">{p.pendingListings}</span>
            </h2>
            <Link to="/admin/queue" className="ap-btn ap-btn-sm">View all</Link>
          </div>
          {pendingApps.length > 0 ? (
            <div className="ap-need-list">
              {pendingApps.map((app) => (
                <Link key={app.id} to="/admin/queue" className="ap-need-item">
                  {app.photo ? (
                    <img src={app.photo} alt="" className="ap-row-thumb" />
                  ) : (
                    <span className="ap-glyph gold"><Building2 size={16} /></span>
                  )}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <strong style={{ display: 'block', fontSize: 13.5 }}>{app.brand}</strong>
                    <span style={{ fontSize: 12, color: 'var(--ap-muted)' }}>{app.title} · {app.city}</span>
                  </div>
                  <span className="ap-pill blue">Review</span>
                </Link>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '26px 12px', color: 'var(--ap-muted)' }}>
              <CircleCheck size={28} color="#07805b" style={{ margin: '0 auto 8px' }} aria-hidden="true" />
              <strong style={{ display: 'block', color: 'var(--ap-ink)' }}>Queue is clear</strong>
              <span style={{ fontSize: 12.5 }}>All brand submissions have been reviewed.</span>
            </div>
          )}
        </section>

        <section className="ap-card">
          <div className="ap-card-head">
            <h2>Needs attention</h2>
            <span className="ap-pill gold">
              {(c.placedOrders || 0) + (p.openGrievances || 0) + (p.openEnquiries || 0) + (g.newCourseRequests || 0)} open
            </span>
          </div>
          <div className="ap-need-list">
            <Link to="/admin/orders" className="ap-need-item">
              <span className="ap-glyph violet"><Package size={16} /></span>
              Orders to confirm
              <b>{c.placedOrders}</b>
              <ChevronRight size={15} color="#768298" />
            </Link>
            <Link to="/admin/support" className="ap-need-item">
              <span className="ap-glyph blue"><Headset size={16} /></span>
              Open tickets &amp; grievances
              <b>{p.openGrievances}</b>
              <ChevronRight size={15} color="#768298" />
            </Link>
            <Link to="/admin/services" className="ap-need-item">
              <span className="ap-glyph gold"><Briefcase size={16} /></span>
              Quotes requested
              <b>{p.openEnquiries}</b>
              <ChevronRight size={15} color="#768298" />
            </Link>
            <Link to="/admin/course" className="ap-need-item">
              <span className="ap-glyph green"><GraduationCap size={16} /></span>
              Course requests
              <b>{g.newCourseRequests}</b>
              <ChevronRight size={15} color="#768298" />
            </Link>
          </div>
        </section>
      </div>

      {/* Row: Recent Orders + Recent DPDP Activity + Privacy Snapshot */}
      <div className="ap-grid-2">
        <section className="ap-card">
          <div className="ap-card-head">
            <h2>Recent orders ({c.totalOrders})</h2>
            <Link to="/admin/orders" className="ap-btn ap-btn-sm">View all</Link>
          </div>
          {effectiveStats?.recentOrders?.length ? (
            <div className="ap-need-list">
              {effectiveStats.recentOrders.slice(0, 5).map((ord) => (
                <Link key={ord.id} to="/admin/orders" className="ap-need-item">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <strong style={{ display: 'block' }}>#{ord.orderCode} · {ord.brandName}</strong>
                    <span style={{ fontSize: 12, color: 'var(--ap-muted)' }}>
                      {ord.customerName} · {formatDateTime(ord.createdAtMs)}
                    </span>
                  </div>
                  <b>{formatMoney(ord.total)}</b>
                  <span className={`ap-pill ${ord.status === 'Delivered' ? 'green' : ord.status === 'Cancelled' ? 'red' : 'gold'}`}>
                    {ord.status}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--ap-muted)', fontSize: 13.5 }}>No orders placed yet.</p>
          )}
        </section>

        <section className="ap-card">
          <div className="ap-card-head">
            <h2>
              <ShieldCheck size={17} color="#07805b" aria-hidden="true" />
              DPDP Act 2023 &amp; brand setup
            </h2>
            <Link to="/admin/users" className="ap-btn ap-btn-sm">User console</Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 12 }}>
            <Link to="/admin/users" style={{ padding: 12, borderRadius: 12, background: 'var(--ap-blue-soft)', color: '#1743a8', textDecoration: 'none' }}>
              <span style={{ fontSize: 11.5, fontWeight: 680 }}>Brands</span>
              <strong style={{ display: 'block', fontSize: 22 }}>{u.brands}</strong>
            </Link>
            <Link to="/admin/users" style={{ padding: 12, borderRadius: 12, background: 'var(--ap-green-soft)', color: '#146c43', textDecoration: 'none' }}>
              <span style={{ fontSize: 11.5, fontWeight: 680 }}>Customers</span>
              <strong style={{ display: 'block', fontSize: 22 }}>{u.customers}</strong>
            </Link>
            <Link to="/admin/team" style={{ padding: 12, borderRadius: 12, background: 'var(--ap-gold-soft)', color: '#70500a', textDecoration: 'none' }}>
              <span style={{ fontSize: 11.5, fontWeight: 680 }}>Admins</span>
              <strong style={{ display: 'block', fontSize: 22 }}>{u.admins}</strong>
            </Link>
          </div>
          <div className="ap-dual" style={{ fontSize: 13 }}>
            <div className="ap-need-item" style={{ padding: '9px 11px' }}>
              Consent granted <b>{u.consentGranted}</b>
            </div>
            <div className="ap-need-item" style={{ padding: '9px 11px' }}>
              Erasure requests <b>{u.erasureRequested}</b>
            </div>
            <div className="ap-need-item" style={{ padding: '9px 11px' }}>
              Verified brands <b>{c.verifiedBrands}/{c.registryBrands}</b>
            </div>
            <div className="ap-need-item" style={{ padding: '9px 11px' }}>
              Direct payment linked <b>{c.brandsWithPayment}</b>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Audit Activity */}
      <section className="ap-card" style={{ marginBottom: 18 }}>
        <div className="ap-card-head">
          <h2>
            <FileText size={16} color="var(--ap-blue)" aria-hidden="true" />
            Recent audit activity ({p.auditEvents})
          </h2>
          <Link to="/admin/backups" className="ap-btn ap-btn-sm">Backups &amp; full log</Link>
        </div>
        {effectiveStats?.recentLogs?.length ? (
          <div className="ap-need-list">
            {effectiveStats.recentLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="ap-need-item" style={{ flexWrap: 'wrap' }}>
                <span className="ap-glyph blue"><ShieldCheck size={15} /></span>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <strong style={{ fontSize: 13 }}>{log.action}</strong>
                  <div style={{ fontSize: 12, color: 'var(--ap-muted)' }}>
                    {log.actorLabel} → {log.targetLabel || '—'}{log.reason ? ` · "${log.reason}"` : ''}
                  </div>
                </div>
                <span style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>{formatDateTime(log.createdAtMs)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--ap-muted)', fontSize: 13.5 }}>All sensitive admin actions are recorded automatically.</p>
        )}
      </section>

      {/* System Status Bar */}
      <div className="ap-systembar">
        <span className="ap-sys-part"><Radio size={15} color="var(--ap-blue)" /> System status</span>
        <span className="ap-sys-part">
          <i className={`ap-sys-dot ${!sys ? 'amber' : sys.dbConnected ? '' : 'red'}`} />
          {!sys ? (loading ? 'Checking MongoDB…' : 'Status unavailable') : `MongoDB ${sys.dbConnected ? 'connected' : 'offline'}`}
        </span>
        <span className="ap-sys-part">
          <i className={`ap-sys-dot ${!sys ? 'amber' : sys.smtpConfigured ? '' : 'amber'}`} />
          {!sys ? 'SMTP checking…' : `SMTP ${sys.smtpConfigured ? 'live' : 'preview'}`}
        </span>
        <span className="ap-sys-part">
          <i className={`ap-sys-dot ${!sys ? 'amber' : sys.googleMode !== 'disabled' ? '' : 'amber'}`} />
          {!sys ? 'OAuth checking…' : `OAuth (${sys.googleMode})`}
        </span>
        <span className="ap-sys-part">
          <i className={`ap-sys-dot ${windowInfo.open ? '' : 'amber'}`} />
          Auction clock
        </span>
      </div>

      {/* Day Drilldown Modal */}
      {dayModal?.cur && (
        <div className="ap-modal-backdrop" onClick={() => setDayModal(null)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Daily comparison">
            <div className="ap-modal-head">
              <h2>{dayModal.cur.label} vs {dayModal.prev?.label || 'previous'}</h2>
              <button type="button" className="ap-icon-btn" onClick={() => setDayModal(null)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <div className="ap-need-list">
              {METRICS.map((m) => (
                <div key={m.key} className="ap-need-item">
                  <span>{m.label}</span>
                  <b>
                    {formatMetricVal(m.key, dayModal.cur[m.key])}
                    <small style={{ color: 'var(--ap-muted)', fontWeight: 500 }}>
                      {' '}vs {formatMetricVal(m.key, dayModal.prev?.[m.key] || 0)}
                    </small>
                  </b>
                </div>
              ))}
              <div className="ap-need-item">
                <span>Refunds</span>
                <b>{formatMoney(dayModal.cur.Refunds || 0)}</b>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
