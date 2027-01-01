import {
  CalendarClock,
  Check,
  CreditCard,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
  Zap,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { billingApi } from '../../api/billingApi'
import { useMarketplace } from '../../hooks/useMarketplace'
import { formatMoney } from '../../utils/helpers'

export function BillingPage({ portalRole = 'brand' }) {
  const isBrand = portalRole === 'brand'
  const { showToast } = useMarketplace()

  const [loading, setLoading] = useState(true)
  const [plans, setPlans] = useState([])
  const [profile, setProfile] = useState(null)
  const [upcoming, setUpcoming] = useState([])
  const [invoices, setInvoices] = useState([])
  const [cycle, setCycle] = useState('monthly')
  const [saving, setSaving] = useState(false)

  // Editable billing details form
  const [details, setDetails] = useState({
    legalName: '',
    gstin: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  })

  // Brand token auto-recharge local state
  const [recharge, setRecharge] = useState({
    enabled: false,
    threshold: 500,
    topupAmount: 1000,
  })

  // Add payment method modal
  const [methodOpen, setMethodOpen] = useState(false)
  const [methodType, setMethodType] = useState('upi')
  const [methodLabel, setMethodLabel] = useState('')
  const [methodValue, setMethodValue] = useState('')
  const [methodError, setMethodError] = useState('')

  // Printable invoice modal
  const [selectedInvoice, setSelectedInvoice] = useState(null)

  useEffect(() => {
    let active = true
    billingApi
      .get(portalRole)
      .then((data) => {
        if (!active) return
        setPlans(data.plans || [])
        setProfile(data.profile || null)
        setUpcoming(data.upcomingPayments || [])
        setInvoices(data.invoices || [])
        setCycle(data.profile?.billingCycle || 'monthly')
        setDetails({
          legalName: data.profile?.billingDetails?.legalName || '',
          gstin: data.profile?.billingDetails?.gstin || '',
          email: data.profile?.billingDetails?.email || '',
          address: data.profile?.billingDetails?.address || '',
          city: data.profile?.billingDetails?.city || '',
          state: data.profile?.billingDetails?.state || '',
          pincode: data.profile?.billingDetails?.pincode || '',
        })
        if (data.profile?.tokenAutoRecharge) {
          setRecharge(data.profile.tokenAutoRecharge)
        }
        setLoading(false)
      })
      .catch(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [portalRole])

  const reloadBilling = async () => {
    try {
      const data = await billingApi.get(portalRole)
      setPlans(data.plans || [])
      setProfile(data.profile || null)
      setUpcoming(data.upcomingPayments || [])
      setInvoices(data.invoices || [])
    } catch {
      showToast('Could not refresh billing data.', 'error')
    }
  }

  const handlePlanSelect = async (planId) => {
    setSaving(true)
    try {
      await billingApi.switchPlan({ portal: portalRole, planId, billingCycle: cycle })
      await reloadBilling()
      showToast('Subscription plan updated (Demo billing).', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update plan.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleAutopay = async (enabled) => {
    try {
      const res = await billingApi.updateAutopay({ portal: portalRole, autopayEnabled: enabled })
      setProfile(res.profile)
      await reloadBilling()
      showToast(enabled ? 'AutoPay enabled.' : 'AutoPay paused.', 'info')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update AutoPay.', 'error')
    }
  }

  const handleSaveRecharge = async (e) => {
    e.preventDefault()
    try {
      const res = await billingApi.updateAutopay({
        portal: portalRole,
        tokenAutoRecharge: {
          enabled: recharge.enabled,
          threshold: Number(recharge.threshold),
          topupAmount: Number(recharge.topupAmount),
        },
      })
      setProfile(res.profile)
      await reloadBilling()
      showToast('Token auto-recharge preferences saved.', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not save auto-recharge rule.', 'error')
    }
  }

  const handleSaveDetails = async (e) => {
    e.preventDefault()
    try {
      const res = await billingApi.updateDetails({ portal: portalRole, ...details })
      setProfile(res.profile)
      showToast('Billing details saved.', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not save billing details.', 'error')
    }
  }

  const handleAddMethod = async (e) => {
    e.preventDefault()
    setMethodError('')
    try {
      const res = await billingApi.addMethod({
        portal: portalRole,
        type: methodType,
        label: methodLabel.trim() || (methodType === 'upi' ? 'UPI AutoPay' : 'Card'),
        value: methodValue.trim(),
      })
      setProfile(res.profile)
      setMethodOpen(false)
      setMethodLabel('')
      setMethodValue('')
      showToast('Payment method added (masked).', 'success')
    } catch (err) {
      setMethodError(err.response?.data?.error || 'Could not add payment method.')
    }
  }

  const handleDefaultMethod = async (id) => {
    try {
      const res = await billingApi.setDefaultMethod(id, portalRole)
      setProfile(res.profile)
      showToast('Default payment method updated.', 'info')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update default method.', 'error')
    }
  }

  const handleRemoveMethod = async (id) => {
    try {
      const res = await billingApi.removeMethod(id, portalRole)
      setProfile(res.profile)
      showToast('Payment method removed.', 'info')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not remove method.', 'error')
    }
  }

  if (loading) {
    return (
      <div className="anim-in">
        <div className="dash-card" style={{ height: 220, opacity: 0.6 }} />
      </div>
    )
  }

  const totalPaid = invoices
    .filter((inv) => inv.status === 'Paid')
    .reduce((sum, inv) => sum + Number(inv.total || 0), 0)

  const methods = profile?.paymentMethods || []

  return (
    <div className="anim-in">
      <div className="dash-header">
        <div>
          <h1>Payments &amp; Billing</h1>
          <p>
            {isBrand
              ? 'Manage your brand subscription, AutoPay mandates, token auto-recharge, GST details, and invoices.'
              : 'Manage your EarlyStage Plus membership, AutoPay renewal, saved payment methods, and order receipts.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={reloadBilling}>
            <RefreshCw size={14} aria-hidden="true" />
            Refresh
          </button>
          {isBrand && (
            <Link to="/brand/wallet" className="btn btn-sm">
              Token Wallet
            </Link>
          )}
        </div>
      </div>

      {/* KPIs */}
      <section className="stats-grid" aria-label="Billing summary">
        <div className="stat-card">
          <span>Active plan</span>
          <strong style={{ color: 'var(--blue)' }}>{profile?.planName || 'Starter'}</strong>
        </div>
        <div className="stat-card">
          <span>AutoPay status</span>
          <strong style={{ color: profile?.autopayEnabled ? 'var(--green)' : 'var(--gray)' }}>
            {profile?.autopayEnabled ? 'Active' : 'Off'}
          </strong>
        </div>
        <div className="stat-card">
          <span>Upcoming dues</span>
          <strong>{upcoming.length}</strong>
        </div>
        <div className="stat-card">
          <span>Total billed (demo)</span>
          <strong className="mono-num">{formatMoney(totalPaid)}</strong>
        </div>
      </section>

      {/* Plans */}
      <section className="dash-card" style={{ marginBottom: 20 }}>
        <div className="dash-card-head" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2>{isBrand ? 'Brand Subscription Plans' : 'Membership Plans'}</h2>
            <p style={{ fontSize: 13.5, color: 'var(--gray)', marginTop: 3 }}>
              {isBrand
                ? 'Choose the tier that matches your launch pipeline. Prices include 18% GST in tax invoices.'
                : 'Upgrade to EarlyStage Plus for free shipping and early drop access.'}
            </p>
          </div>
          <div style={{ display: 'inline-flex', background: 'var(--paper)', padding: 4, borderRadius: 99, border: '1px solid var(--line)' }}>
            {['monthly', 'yearly'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCycle(c)}
                style={{
                  border: 0,
                  borderRadius: 99,
                  padding: '6px 14px',
                  fontSize: 13,
                  fontWeight: 650,
                  background: cycle === c ? 'var(--ink)' : 'transparent',
                  color: cycle === c ? '#fff' : 'var(--gray)',
                }}
              >
                {c === 'monthly' ? 'Monthly' : 'Yearly (Save 2 mo)'}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${plans.length === 2 ? 2 : 3}, minmax(0, 1fr))`,
            gap: 16,
          }}
          className="cart-layout-grid"
        >
          {plans.map((plan) => {
            const isCurrent = profile?.planId === plan.id && profile?.billingCycle === cycle
            const price = cycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice
            return (
              <article
                key={plan.id}
                style={{
                  padding: 20,
                  borderRadius: 16,
                  border: isCurrent ? '2px solid var(--blue)' : '1px solid var(--line-strong)',
                  background: isCurrent ? '#f4f8ff' : 'var(--surface)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <h3 style={{ fontSize: 19 }}>{plan.name}</h3>
                  {isCurrent ? (
                    <span className="badge badge-green">Current</span>
                  ) : plan.badge ? (
                    <span className="badge badge-amber">{plan.badge}</span>
                  ) : null}
                </div>
                <div>
                  <strong className="mono-num" style={{ fontSize: 28 }}>
                    {price === 0 ? 'Free' : formatMoney(price)}
                  </strong>
                  {price > 0 && (
                    <span style={{ fontSize: 13.5, color: 'var(--gray)' }}>
                      {' '}/ {cycle === 'yearly' ? 'year' : 'month'}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: 13.5, color: 'var(--gray)' }}>{plan.tagline}</p>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 7, flex: 1 }}>
                  {plan.features.map((f) => (
                    <li key={f} style={{ display: 'flex', gap: 8, fontSize: 13.5, color: 'var(--ink)' }}>
                      <Check size={15} color="var(--green)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  disabled={saving || isCurrent}
                  className={`btn btn-sm ${isCurrent ? 'btn-secondary' : ''}`}
                  style={{ width: '100%', marginTop: 6 }}
                  onClick={() => handlePlanSelect(plan.id)}
                >
                  {isCurrent ? 'Active Plan' : price === 0 ? 'Switch to Free' : `Select ${plan.name}`}
                </button>
              </article>
            )
          })}
        </div>
      </section>

      <div className="dash-grid-2">
        {/* Upcoming Payments & AutoPay */}
        <div style={{ display: 'grid', gap: 20 }}>
          <section className="dash-card" style={{ display: 'grid', gap: 14 }}>
            <div className="dash-card-head" style={{ marginBottom: 0 }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CalendarClock size={19} color="var(--blue)" aria-hidden="true" />
                Upcoming Payments &amp; AutoPay
              </h2>
            </div>

            {/* Subscription AutoPay toggle */}
            <div style={{ padding: 14, borderRadius: 12, background: 'var(--paper)', border: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div>
                <strong style={{ display: 'block', fontSize: 14.5 }}>Subscription AutoPay</strong>
                <span style={{ fontSize: 13, color: 'var(--gray)' }}>
                  {profile?.planPrice > 0
                    ? `Next renewal: ${profile?.nextBillingAt ? new Date(profile.nextBillingAt).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : 'Pending'} · ${formatMoney(profile.planPrice)}`
                    : 'Available when you upgrade to a paid plan.'}
                </span>
              </div>
              <button
                type="button"
                disabled={!profile?.planPrice}
                className={`btn btn-sm ${profile?.autopayEnabled ? '' : 'btn-secondary'}`}
                onClick={() => handleToggleAutopay(!profile?.autopayEnabled)}
              >
                {profile?.autopayEnabled ? 'Enabled' : 'Enable'}
              </button>
            </div>

            {/* Brand-only: Token Auto-Recharge Rule */}
            {isBrand && (
              <form
                onSubmit={handleSaveRecharge}
                style={{ padding: 14, borderRadius: 12, background: '#fffaf0', border: '1px solid #f2dfb0', display: 'grid', gap: 10 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <strong style={{ fontSize: 14.5, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Zap size={15} color="#b26b00" aria-hidden="true" />
                    Token Auto-Recharge Rule
                  </strong>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(recharge.enabled)}
                      onChange={(e) => setRecharge((p) => ({ ...p, enabled: e.target.checked }))}
                    />
                    Active
                  </label>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div className="field-group">
                    <label htmlFor="rc-thresh">When balance below (TKN)</label>
                    <input
                      id="rc-thresh"
                      type="number"
                      min={100}
                      max={100000}
                      value={recharge.threshold}
                      onChange={(e) => setRecharge((p) => ({ ...p, threshold: e.target.value }))}
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="rc-amt">Auto top-up (TKN = ₹)</label>
                    <input
                      id="rc-amt"
                      type="number"
                      min={100}
                      max={500000}
                      value={recharge.topupAmount}
                      onChange={(e) => setRecharge((p) => ({ ...p, topupAmount: e.target.value }))}
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-secondary btn-sm" style={{ width: 'fit-content' }}>
                  Save Auto-Recharge Rule
                </button>
              </form>
            )}

            {/* Upcoming items list */}
            {upcoming.length > 0 ? (
              <div style={{ display: 'grid', gap: 8 }}>
                {upcoming.map((item) => (
                  <div key={item.id} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div>
                      <strong style={{ fontSize: 13.5, display: 'block' }}>{item.title}</strong>
                      <span style={{ fontSize: 12.5, color: 'var(--gray)' }}>
                        {item.type}
                        {item.dueAt ? ` · ${new Date(item.dueAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}` : ''}
                      </span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <strong className="mono-num" style={{ display: 'block', fontSize: 14 }}>
                        {formatMoney(item.amount)}
                      </strong>
                      <span className={`badge ${item.autopay ? 'badge-green' : 'badge-amber'}`} style={{ fontSize: 10.5 }}>
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: 13.5, color: 'var(--muted)' }}>
                No upcoming scheduled payments right now.
              </p>
            )}
          </section>

          {/* Saved Payment Methods */}
          <section className="dash-card" style={{ display: 'grid', gap: 12 }}>
            <div className="dash-card-head" style={{ marginBottom: 0 }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <CreditCard size={18} color="var(--blue)" aria-hidden="true" />
                Saved Payment Methods
              </h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMethodOpen(true)}>
                <Plus size={14} aria-hidden="true" /> Add
              </button>
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={14} color="var(--green)" aria-hidden="true" />
              Only masked UPI handles &amp; card last-4 digits are stored (demo — never full card numbers).
            </p>
            {methods.length === 0 ? (
              <p style={{ fontSize: 13.5, color: 'var(--gray)' }}>No saved methods yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: 8 }}>
                {methods.map((m) => (
                  <div key={m.id} style={{ padding: 12, borderRadius: 12, background: 'var(--paper)', border: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div>
                      <strong style={{ fontSize: 14 }}>
                        {m.label} {m.isDefault && <span className="badge badge-green" style={{ marginLeft: 6, fontSize: 10.5 }}>Default</span>}
                      </strong>
                      <div className="mono-num" style={{ fontSize: 12.5, color: 'var(--gray)' }}>
                        {m.type.toUpperCase()} · {m.maskedValue}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {!m.isDefault && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleDefaultMethod(m.id)}>
                          Set default
                        </button>
                      )}
                      <button type="button" className="btn btn-danger btn-sm" style={{ padding: '6px 9px' }} aria-label="Remove method" onClick={() => handleRemoveMethod(m.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Billing / GST Details */}
        <form className="dash-card" onSubmit={handleSaveDetails} style={{ display: 'grid', gap: 13, alignContent: 'start' }}>
          <h2 style={{ fontSize: 20 }}>
            {isBrand ? 'GST & Business Billing Details' : 'Billing Address & Receipt Details'}
          </h2>
          <p style={{ fontSize: 13.5, color: 'var(--gray)' }}>
            {isBrand
              ? 'Shown on your EarlyStage tax invoices for subscriptions and services.'
              : 'Used on your order receipts and EarlyStage Plus membership invoices.'}
          </p>

          <div className="field-group">
            <label htmlFor="bd-name">{isBrand ? 'Legal business name' : 'Full name'}</label>
            <input id="bd-name" value={details.legalName} onChange={(e) => setDetails((p) => ({ ...p, legalName: e.target.value }))} />
          </div>

          {isBrand && (
            <div className="field-group">
              <label htmlFor="bd-gst">GSTIN (optional, 15 chars)</label>
              <input id="bd-gst" maxLength={15} placeholder="22AAAAA0000A1Z5" value={details.gstin} onChange={(e) => setDetails((p) => ({ ...p, gstin: e.target.value.toUpperCase() }))} />
            </div>
          )}

          <div className="field-group">
            <label htmlFor="bd-email">Billing email</label>
            <input id="bd-email" type="email" value={details.email} onChange={(e) => setDetails((p) => ({ ...p, email: e.target.value }))} />
          </div>

          <div className="field-group">
            <label htmlFor="bd-addr">Address</label>
            <input id="bd-addr" value={details.address} onChange={(e) => setDetails((p) => ({ ...p, address: e.target.value }))} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="field-group">
              <label htmlFor="bd-city">City</label>
              <input id="bd-city" value={details.city} onChange={(e) => setDetails((p) => ({ ...p, city: e.target.value }))} />
            </div>
            <div className="field-group">
              <label htmlFor="bd-state">State</label>
              <input id="bd-state" value={details.state} onChange={(e) => setDetails((p) => ({ ...p, state: e.target.value }))} />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="bd-pin">Pincode</label>
            <input id="bd-pin" maxLength={12} value={details.pincode} onChange={(e) => setDetails((p) => ({ ...p, pincode: e.target.value }))} />
          </div>

          <button type="submit" className="btn btn-sm" style={{ width: 'fit-content' }}>
            Save billing details
          </button>
        </form>
      </div>

      {/* Invoices & Payment History */}
      <section className="dash-card" style={{ marginTop: 20 }}>
        <div className="dash-card-head">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Receipt size={19} color="var(--blue)" aria-hidden="true" />
            {isBrand ? 'Invoices & Payment History' : 'Receipts & Payment History'}
          </h2>
          <span className="badge badge-neutral">{invoices.length} records</span>
        </div>

        <div className="notice-box" style={{ marginBottom: 14, fontSize: 12.5 }}>
          Demo billing mode — subscriptions, AutoPay toggles, and invoices are
          saved live in MongoDB with no real money charged.
        </div>

        {invoices.length === 0 ? (
          <p style={{ fontSize: 14, color: 'var(--gray)' }}>No invoices or receipts yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Description</th>
                  <th>Method</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Receipt</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="mono-num"><strong>{inv.invoiceCode}</strong></td>
                    <td>{inv.description}</td>
                    <td style={{ fontSize: 12.5, color: 'var(--gray)' }}>{inv.paymentMethodLabel}</td>
                    <td className="mono-num"><strong>{formatMoney(inv.total)}</strong></td>
                    <td>
                      <span className={`badge ${inv.status === 'Paid' ? 'badge-green' : 'badge-amber'}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                      {new Date(inv.paidAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                    </td>
                    <td>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedInvoice(inv)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add Payment Method Modal */}
      {methodOpen && (
        <div className="reg-modal-backdrop" onClick={() => setMethodOpen(false)}>
          <div className="reg-modal" onClick={(e) => e.stopPropagation()}>
            <div className="reg-modal-head">
              <h2>Add Payment Method (Demo)</h2>
              <button type="button" className="reg-btn reg-round" style={{ width: 34, height: 34 }} onClick={() => setMethodOpen(false)}>
                <X size={17} />
              </button>
            </div>
            <form className="reg-modal-body" onSubmit={handleAddMethod}>
              <label>
                Method type
                <select value={methodType} onChange={(e) => { setMethodType(e.target.value); setMethodValue('') }}>
                  <option value="upi">UPI AutoPay ID</option>
                  <option value="card">Card (last 4 digits only)</option>
                </select>
              </label>
              <label>
                Nickname
                <input placeholder={methodType === 'upi' ? 'Business UPI' : 'HDFC Visa'} value={methodLabel} onChange={(e) => setMethodLabel(e.target.value)} />
              </label>
              <label>
                {methodType === 'upi' ? 'UPI ID' : 'Last 4 digits only'}
                <input
                  required
                  maxLength={methodType === 'upi' ? 60 : 4}
                  placeholder={methodType === 'upi' ? 'name@upi' : '4242'}
                  value={methodValue}
                  onChange={(e) => setMethodValue(e.target.value)}
                />
              </label>
              {methodError && <p style={{ color: 'var(--red)', fontSize: 13 }}>{methodError}</p>}
              <div className="reg-modal-actions">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMethodOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-sm">Save method</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice / Receipt Modal */}
      {selectedInvoice && (
        <div className="reg-modal-backdrop" onClick={() => setSelectedInvoice(null)}>
          <div className="reg-modal" onClick={(e) => e.stopPropagation()}>
            <div className="reg-modal-head">
              <h2>{isBrand ? 'Tax Invoice (Preview)' : 'Order Receipt (Preview)'}</h2>
              <button type="button" className="reg-btn reg-round" style={{ width: 34, height: 34 }} onClick={() => setSelectedInvoice(null)}>
                <X size={17} />
              </button>
            </div>
            <div className="reg-modal-body" style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>
                <div>
                  <strong style={{ fontSize: 18 }}>EarlyStage.in</strong>
                  <div style={{ fontSize: 12.5, color: 'var(--gray)' }}>Invoice #{selectedInvoice.invoiceCode}</div>
                </div>
                <span className="badge badge-green">{selectedInvoice.status}</span>
              </div>
              <div style={{ fontSize: 13.5, color: 'var(--gray)' }}>
                Billed to: <strong style={{ color: 'var(--ink)' }}>{details.legalName || 'Account Holder'}</strong>
                {isBrand && details.gstin ? ` · GSTIN: ${details.gstin}` : ''}
                {details.address ? <div>{details.address}, {details.city} {details.state} {details.pincode}</div> : null}
              </div>
              <div style={{ padding: 12, borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)', display: 'grid', gap: 6, fontSize: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{selectedInvoice.description}</span>
                  <strong className="mono-num">{formatMoney(selectedInvoice.subtotal)}</strong>
                </div>
                {Number(selectedInvoice.gstAmount) > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--gray)' }}>
                    <span>GST (18% incl.)</span>
                    <span className="mono-num">{formatMoney(selectedInvoice.gstAmount)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--line)', paddingTop: 6, fontSize: 16 }}>
                  <strong>Total</strong>
                  <strong className="mono-num">{formatMoney(selectedInvoice.total)}</strong>
                </div>
              </div>
              <div className="reg-modal-actions">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
                  <Printer size={14} /> Print / PDF
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setSelectedInvoice(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
