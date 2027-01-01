import {
  Activity,
  ArrowRight,
  Briefcase,
  Building2,
  CreditCard,
  Crown,
  FileText,
  GraduationCap,
  Package,
  RefreshCw,
  ShieldCheck,
  Store,
  Users,
  Wallet,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchAdminStatsApi } from '../../api/adminApi'
import { formatMoney } from '../../utils/helpers'

function formatDate(ms) {
  if (!ms) return '—'
  return new Date(ms).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function AdminOverviewPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    fetchAdminStatsApi()
      .then((res) => setStats(res))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    fetchAdminStatsApi()
      .then((res) => {
        if (active) setStats(res)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const u = stats?.users || {
    total: 0, brands: 0, customers: 0, admins: 0,
    suspended: 0, erasureRequested: 0, consentGranted: 0,
  }
  const p = stats?.platform || {
    pendingListings: 0, liveListings: 0, archivedListings: 0, totalListings: 0,
    openEnquiries: 0, totalEnquiries: 0, openGrievances: 0, auditEvents: 0,
  }
  const c = stats?.commerce || {
    totalOrders: 0, placedOrders: 0, deliveredOrders: 0, cancelledOrders: 0, totalGmv: 0,
    registryBrands: 0, verifiedBrands: 0, brandsWithPayment: 0, brandsWithShipping: 0,
  }
  const e = stats?.economy || {
    totalTokensCirculating: 0, totalTokensLocked: 0, activeBidsToday: 0,
    auctionOpen: false, topBidToday: 0, cutoffBidToday: 0, tokenTopupsTotal: 0,
  }
  const b = stats?.billing || {
    totalProfiles: 0, paidSubscriptions: 0, autopayActive: 0, totalInvoices: 0, totalBilled: 0,
  }
  const g = stats?.growth || {
    totalCourseRequests: 0, newCourseRequests: 0, totalLeads: 0,
  }
  const sys = stats?.system || {
    dbConnected: false, smtpConfigured: false, googleMode: 'disabled', uptimeSec: 0,
  }

  const quickLinks = [
    { to: '/admin/queue', label: 'Moderation Queue', meta: `${p.pendingListings} pending`, Icon: Store },
    { to: '/admin/registry', label: 'Brand Registry', meta: `${c.verifiedBrands}/${c.registryBrands} verified`, Icon: Building2 },
    { to: '/admin/auction', label: 'Daily Auction', meta: `${e.activeBidsToday} real bids today`, Icon: Crown },
    { to: '/admin/wallets', label: 'Token Wallets', meta: `${Number(e.totalTokensCirculating).toLocaleString('en-IN')} TKN live`, Icon: Wallet },
    { to: '/admin/orders', label: 'Orders (0% Fee)', meta: `${c.placedOrders} new · ${c.totalOrders} total`, Icon: Package },
    { to: '/admin/billing', label: 'Billing & Plans', meta: `${b.paidSubscriptions} paid · ${b.autopayActive} AutoPay`, Icon: CreditCard },
    { to: '/admin/services', label: 'Service Enquiries', meta: `${p.openEnquiries} open`, Icon: Briefcase },
    { to: '/admin/course', label: 'Course Requests', meta: `${g.newCourseRequests} new`, Icon: GraduationCap },
  ]

  return (
    <div className="anim-in">
      <div className="dash-header">
        <div>
          <h1>Admin Control Center</h1>
          <p>
            Unified platform operations across Brands, Customers, Auctions, Token Economy, Billing &amp; DPDP Act 2023.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary btn-sm" disabled={loading} onClick={load}>
            <RefreshCw size={14} aria-hidden="true" />
            Refresh
          </button>
          <Link to="/admin/users" className="btn btn-sm">
            <Users size={15} aria-hidden="true" />
            User Management
          </Link>
        </div>
      </div>

      {/* Live Infrastructure Health Strip */}
      <section
        className="dash-card"
        style={{
          marginBottom: 18,
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13.5 }}>
          <Activity size={16} color="var(--blue)" aria-hidden="true" />
          Live Infrastructure Status
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className={`badge ${sys.dbConnected ? 'badge-green' : 'badge-red'}`}>
            MongoDB: {sys.dbConnected ? 'Connected' : 'Offline'}
          </span>
          <span className={`badge ${sys.smtpConfigured ? 'badge-green' : 'badge-amber'}`}>
            SMTP Mail: {sys.smtpConfigured ? 'Configured' : 'Preview Mode'}
          </span>
          <span className={`badge ${sys.googleMode !== 'disabled' ? 'badge-green' : 'badge-neutral'}`}>
            Google OAuth: {sys.googleMode}
          </span>
          <span className={`badge ${e.auctionOpen ? 'badge-green' : 'badge-amber'}`}>
            Auction: {e.auctionOpen ? 'Open (IST)' : 'Between Rounds'}
          </span>
          <span className="badge badge-neutral mono-num">
            Uptime: {Math.floor((sys.uptimeSec || 0) / 60)}m
          </span>
        </div>
      </section>

      {/* Primary KPIs */}
      <section className="stats-grid" aria-label="Primary platform KPIs">
        <div className="stat-card">
          <span>Active Users</span>
          <strong>{u.total}</strong>
        </div>
        <div className="stat-card">
          <span>Marketplace GMV (0% Fee)</span>
          <strong className="mono-num">{formatMoney(c.totalGmv)}</strong>
        </div>
        <div className="stat-card">
          <span>Circulating + Locked Tokens</span>
          <strong className="mono-num">
            {Number(e.totalTokensCirculating + e.totalTokensLocked).toLocaleString('en-IN')}
          </strong>
        </div>
        <div className="stat-card">
          <span>Total Billed (Demo)</span>
          <strong className="mono-num">{formatMoney(b.totalBilled)}</strong>
        </div>
      </section>

      {/* Quick Control Modules Grid */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))',
          gap: 12,
          marginBottom: 20,
        }}
      >
        {quickLinks.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="dash-card"
            style={{
              padding: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              textDecoration: 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
              <span
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 11,
                  background: 'var(--paper-elevated)',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <item.Icon size={17} color="var(--blue)" aria-hidden="true" />
              </span>
              <div style={{ minWidth: 0 }}>
                <strong style={{ display: 'block', fontSize: 13.5, color: 'var(--ink)' }}>
                  {item.label}
                </strong>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>{item.meta}</span>
              </div>
            </div>
            <ArrowRight size={15} color="var(--muted)" aria-hidden="true" />
          </Link>
        ))}
      </section>

      {/* Row 1: DPDP Compliance + Auction & Economy */}
      <div className="dash-grid-2" style={{ marginBottom: 20 }}>
        <section className="dash-card">
          <div className="dash-card-head">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={18} color="var(--green)" aria-hidden="true" />
              Users &amp; DPDP Compliance Snapshot
            </h2>
            <Link to="/admin/users" className="text-link" style={{ fontSize: 13.5 }}>
              Open console <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 14 }}>
            <div style={{ padding: 14, borderRadius: 14, background: 'var(--blue-soft)', color: '#1743a8' }}>
              <span style={{ fontSize: 12, fontWeight: 650 }}>Brands</span>
              <strong style={{ display: 'block', fontSize: 26 }}>{u.brands}</strong>
            </div>
            <div style={{ padding: 14, borderRadius: 14, background: 'var(--green-soft)', color: '#146c43' }}>
              <span style={{ fontSize: 12, fontWeight: 650 }}>Customers</span>
              <strong style={{ display: 'block', fontSize: 26 }}>{u.customers}</strong>
            </div>
            <div style={{ padding: 14, borderRadius: 14, background: 'var(--amber-soft)', color: '#70500a' }}>
              <span style={{ fontSize: 12, fontWeight: 650 }}>Admins</span>
              <strong style={{ display: 'block', fontSize: 26 }}>{u.admins}</strong>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, fontSize: 13.5 }}>
            <div style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)' }}>
              Consent Granted: <strong>{u.consentGranted}</strong>
            </div>
            <div style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)' }}>
              Open Grievances: <strong>{p.openGrievances}</strong>
            </div>
            <div style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)' }}>
              Suspended Accounts: <strong>{u.suspended}</strong>
            </div>
            <div style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)' }}>
              Erasure Requested: <strong>{u.erasureRequested}</strong>
            </div>
          </div>
        </section>

        <section className="dash-card">
          <div className="dash-card-head">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Crown size={18} color="#9a6908" aria-hidden="true" />
              Auction, Tokens &amp; Brand Adoption
            </h2>
            <Link to="/admin/auction" className="text-link" style={{ fontSize: 13.5 }}>
              Auction board <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, fontSize: 13.5 }}>
            <div style={{ padding: '11px 13px', borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)' }}>
              #1 King Bid Today
              <strong className="mono-num" style={{ display: 'block', fontSize: 19, marginTop: 2 }}>
                {formatMoney(e.topBidToday)}
              </strong>
            </div>
            <div style={{ padding: '11px 13px', borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)' }}>
              20th Slot Cutoff
              <strong className="mono-num" style={{ display: 'block', fontSize: 19, marginTop: 2 }}>
                {formatMoney(e.cutoffBidToday)}
              </strong>
            </div>
            <div style={{ padding: '11px 13px', borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)' }}>
              Tokens Locked (Escrow): <strong className="mono-num">{Number(e.totalTokensLocked).toLocaleString('en-IN')}</strong>
            </div>
            <div style={{ padding: '11px 13px', borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)' }}>
              Token Top-ups All-time: <strong className="mono-num">{Number(e.tokenTopupsTotal).toLocaleString('en-IN')}</strong>
            </div>
            <div style={{ padding: '11px 13px', borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)' }}>
              Direct Payment Linked: <strong>{c.brandsWithPayment} brands</strong>
            </div>
            <div style={{ padding: '11px 13px', borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)' }}>
              Shipping API Connected: <strong>{c.brandsWithShipping} brands</strong>
            </div>
            <div style={{ padding: '11px 13px', borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)' }}>
              Live / Total Listings: <strong>{p.liveListings} / {p.totalListings}</strong>
            </div>
            <div style={{ padding: '11px 13px', borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)' }}>
              Founder Leads Captured: <strong>{g.totalLeads}</strong>
            </div>
          </div>
        </section>
      </div>

      {/* Row 2: Recent Orders + Recent DPDP Audit Logs */}
      <div className="dash-grid-2">
        <section className="dash-card">
          <div className="dash-card-head">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Package size={16} color="var(--blue)" aria-hidden="true" />
              Recent Marketplace Orders ({c.totalOrders})
            </h3>
            <Link to="/admin/orders" className="text-link" style={{ fontSize: 13 }}>
              All orders
            </Link>
          </div>
          {stats?.recentOrders?.length > 0 ? (
            <div style={{ display: 'grid', gap: 8 }}>
              {stats.recentOrders.map((ord) => (
                <div
                  key={ord.id}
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
                    <strong className="mono-num">#{ord.orderCode}</strong> · {ord.brandName}
                    <div style={{ color: 'var(--muted)', fontSize: 12 }}>
                      {ord.customerName} · {formatDate(ord.createdAtMs)}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong className="mono-num" style={{ display: 'block' }}>{formatMoney(ord.total)}</strong>
                    <span className={`badge ${ord.status === 'Delivered' ? 'badge-green' : ord.status === 'Cancelled' ? 'badge-red' : 'badge-amber'}`} style={{ fontSize: 10.5 }}>
                      {ord.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 13.5, color: 'var(--gray)' }}>No orders placed yet.</p>
          )}
        </section>

        <section className="dash-card">
          <div className="dash-card-head">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <FileText size={16} color="var(--blue)" aria-hidden="true" />
              Recent DPDP Audit Events ({p.auditEvents})
            </h3>
            <Link to="/admin/users?tab=audit" className="text-link" style={{ fontSize: 13 }}>
              All logs
            </Link>
          </div>

          {stats?.recentLogs?.length > 0 ? (
            <div style={{ display: 'grid', gap: 8 }}>
              {stats.recentLogs.map((log) => (
                <div
                  key={log.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--paper)',
                    border: '1px solid var(--line)',
                    fontSize: 13,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ color: 'var(--ink)' }}>{log.action}</strong>
                    <span style={{ color: 'var(--muted)', fontSize: 11.5 }}>{formatDate(log.createdAtMs)}</span>
                  </div>
                  <div style={{ color: 'var(--gray)', marginTop: 2 }}>
                    {log.actorLabel} → {log.targetLabel || '—'}
                    {log.reason ? ` · "${log.reason}"` : ''}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 13.5, color: 'var(--gray)' }}>
              Sensitive admin actions (PII reveals, brand verifications, role edits, exports, erasures) are automatically logged here.
            </p>
          )}
        </section>
      </div>
    </div>
  )
}
