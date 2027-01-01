import {
  CalendarClock,
  Check,
  CreditCard,
  Crown,
  Download,
  Info,
  Pencil,
  Plus,
  Printer,
  ReceiptText,
  RefreshCw,
  Smartphone,
  Trash2,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { billingApi } from '../../api/billingApi'
import { CustomerModal } from '../../components/customer/CustomerModal'
import { useAuth } from '../../hooks/useAuth'
import { useMarketplace } from '../../hooks/useMarketplace'
import { downloadInvoiceReceipt, formatDateIN } from '../../utils/customerPortalHelpers'
import { formatMoney } from '../../utils/helpers'

export function CustomerBillingPage() {
  const { user } = useAuth()
  const { showToast } = useMarketplace()

  const [loading, setLoading] = useState(true)
  const [plans, setPlans] = useState([])
  const [profile, setProfile] = useState(null)
  const [invoices, setInvoices] = useState([])
  const [cycle, setCycle] = useState('monthly')
  const [saving, setSaving] = useState(false)

  const [details, setDetails] = useState({
    legalName: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  })

  const [addressOpen, setAddressOpen] = useState(false)
  const [methodOpen, setMethodOpen] = useState(false)
  const [methodType, setMethodType] = useState('upi')
  const [methodLabel, setMethodLabel] = useState('')
  const [methodValue, setMethodValue] = useState('')
  const [methodError, setMethodError] = useState('')
  const [selectedInvoice, setSelectedInvoice] = useState(null)

  const applyData = (data) => {
    setPlans(data.plans || [])
    setProfile(data.profile || null)
    setInvoices(data.invoices || [])
    setCycle(data.profile?.billingCycle || 'monthly')
    setDetails({
      legalName: data.profile?.billingDetails?.legalName || user?.name || '',
      email: data.profile?.billingDetails?.email || user?.email || '',
      address: data.profile?.billingDetails?.address || '',
      city: data.profile?.billingDetails?.city || '',
      state: data.profile?.billingDetails?.state || '',
      pincode: data.profile?.billingDetails?.pincode || '',
    })
  }

  useEffect(() => {
    let active = true
    billingApi
      .get('customer')
      .then((data) => {
        if (active) {
          applyData(data)
          setLoading(false)
        }
      })
      .catch(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const reloadBilling = async () => {
    try {
      const data = await billingApi.get('customer')
      applyData(data)
      showToast('Billing refreshed.', 'info')
    } catch {
      showToast('Could not refresh billing data.', 'error')
    }
  }

  const handlePlanSelect = async (planId) => {
    setSaving(true)
    try {
      await billingApi.switchPlan({ portal: 'customer', planId, billingCycle: cycle })
      const data = await billingApi.get('customer')
      applyData(data)
      showToast('Membership plan updated (demo billing).', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update plan.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleAutopay = async () => {
    if (!profile?.planPrice) return
    try {
      await billingApi.updateAutopay({ portal: 'customer', autopayEnabled: !profile.autopayEnabled })
      const data = await billingApi.get('customer')
      applyData(data)
      showToast(!profile.autopayEnabled ? 'AutoPay enabled.' : 'AutoPay turned off.', 'info')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update AutoPay.', 'error')
    }
  }

  const handleSaveAddress = async (e) => {
    e.preventDefault()
    try {
      const res = await billingApi.updateDetails({ portal: 'customer', ...details })
      setProfile(res.profile)
      setAddressOpen(false)
      showToast('Billing address saved.', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not save billing address.', 'error')
    }
  }

  const handleAddMethod = async (e) => {
    e.preventDefault()
    setMethodError('')
    try {
      const res = await billingApi.addMethod({
        portal: 'customer',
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
      const res = await billingApi.setDefaultMethod(id, 'customer')
      setProfile(res.profile)
      showToast('Default payment method updated.', 'info')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update default method.', 'error')
    }
  }

  const handleRemoveMethod = async (id) => {
    try {
      const res = await billingApi.removeMethod(id, 'customer')
      setProfile(res.profile)
      showToast('Payment method removed.', 'info')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not remove method.', 'error')
    }
  }

  if (loading) {
    return (
      <div className="cp-panel" style={{ minHeight: 220, opacity: 0.65 }}>
        Loading billing…
      </div>
    )
  }

  const totalPaid = invoices
    .filter((inv) => inv.status === 'Paid')
    .reduce((s, inv) => s + Number(inv.total || 0), 0)
  const methods = profile?.paymentMethods || []
  const isPlus = profile?.planId === 'plus'
  const addressLine = [details.address, details.city, details.state, details.pincode]
    .filter(Boolean)
    .join(', ')

  return (
    <div className="anim-in">
      <div className="cp-page-head">
        <div>
          <h1>Payments &amp; billing</h1>
          <p>Manage your membership, payment preferences and receipts.</p>
        </div>
        <button type="button" className="cp-btn" onClick={reloadBilling}>
          <RefreshCw size={16} aria-hidden="true" />
          Refresh
        </button>
      </div>

      {/* 4 KPI cards */}
      <div className="cp-billing-stats">
        <div className="cp-panel">
          <p>Active plan</p>
          <h2>{profile?.planName || 'Free Explorer'}</h2>
        </div>
        <div className="cp-panel">
          <p>AutoPay</p>
          <h2>{profile?.autopayEnabled ? 'On' : 'Off'}</h2>
        </div>
        <div className="cp-panel">
          <p>{isPlus && !profile?.autopayEnabled ? 'Plan ends' : 'Next payment'}</p>
          <h2>{isPlus && profile?.nextBillingAt ? formatDateIN(profile.nextBillingAt, true) : 'None'}</h2>
        </div>
        <div className="cp-panel">
          <p>Total billed · demo</p>
          <h2>{formatMoney(totalPaid)}</h2>
        </div>
      </div>

      <div className="cp-stack">
        {/* Plans */}
        <section className="cp-panel">
          <div className="cp-panel-title" style={{ flexWrap: 'wrap' }}>
            <h2>Membership plans</h2>
            <div className="cp-filters">
              {[
                ['monthly', 'Monthly'],
                ['yearly', 'Yearly · Save 2 months'],
              ].map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={`cp-filter ${cycle === val ? 'selected' : ''}`}
                  aria-pressed={cycle === val}
                  onClick={() => setCycle(val)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="cp-plans">
            {plans.map((plan) => {
              const paid = plan.id !== 'free'
              const isCurrent = profile?.planId === plan.id && (!paid || profile?.billingCycle === cycle)
              const price = cycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice
              return (
                <article key={plan.id} className={`cp-plan ${paid ? 'paid' : ''}`}>
                  <div className="cp-split">
                    <h3>
                      {paid && <Crown size={18} aria-hidden="true" />}
                      {plan.name}
                    </h3>
                    {isCurrent ? (
                      <span className="cp-chip">Active</span>
                    ) : plan.badge ? (
                      <span className="cp-chip gold">{plan.badge}</span>
                    ) : null}
                  </div>
                  <div className="cp-plan-price">
                    {price === 0 ? (
                      'Free'
                    ) : (
                      <>
                        {formatMoney(price)} <small>/ {cycle === 'yearly' ? 'year' : 'month'}</small>
                      </>
                    )}
                  </div>
                  <ul>
                    {(plan.features || []).map((f) => (
                      <li key={f}>
                        <Check size={16} aria-hidden="true" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    disabled={saving || isCurrent}
                    className={`cp-btn full ${paid ? 'primary' : ''}`}
                    onClick={() => handlePlanSelect(plan.id)}
                  >
                    {isCurrent ? 'Current plan' : paid ? 'Choose Plus' : 'Switch to Free'}
                  </button>
                </article>
              )
            })}
          </div>
        </section>

        {/* Bottom 2 columns */}
        <div className="cp-cols">
          <div className="cp-stack">
            <section className="cp-panel">
              <div className="cp-panel-title">
                <h2>Upcoming payments</h2>
              </div>
              {isPlus ? (
                <div className="cp-line-row" style={{ paddingTop: 0, paddingBottom: 0 }}>
                  <span className="cp-glyph">
                    <CalendarClock size={19} aria-hidden="true" />
                  </span>
                  <span className="cp-rowtext">
                    <strong>
                      {profile?.autopayEnabled ? 'Renews ' : 'Access until '}
                      {profile?.nextBillingAt ? formatDateIN(profile.nextBillingAt, true) : 'next cycle'}
                    </strong>
                    <small>
                      {profile?.autopayEnabled
                        ? `${formatMoney(profile.planPrice || 0)} · AutoPay enabled (demo)`
                        : 'No payment scheduled'}
                    </small>
                  </span>
                  <button
                    type="button"
                    className="cp-switch"
                    role="switch"
                    aria-checked={Boolean(profile?.autopayEnabled)}
                    aria-label="Toggle AutoPay"
                    onClick={handleToggleAutopay}
                  >
                    <span />
                  </button>
                </div>
              ) : (
                <p style={{ fontSize: 14 }}>No payments due on your Free Explorer plan.</p>
              )}
            </section>

            <section className="cp-panel">
              <div className="cp-panel-title">
                <h2>Payment methods</h2>
                <button type="button" className="cp-text-btn" onClick={() => setMethodOpen(true)}>
                  <Plus size={15} aria-hidden="true" /> Add
                </button>
              </div>
              {methods.length === 0 ? (
                <p style={{ fontSize: 14 }}>
                  No saved methods yet. Add a masked UPI handle or card last-4 digits (demo).
                </p>
              ) : (
                <div>
                  {methods.map((m) => (
                    <div key={m.id} className="cp-line-row">
                      <span className="cp-glyph">
                        {m.type === 'upi' ? <Smartphone size={19} /> : <CreditCard size={19} />}
                      </span>
                      <span className="cp-rowtext">
                        <strong>{m.label}</strong>
                        <small>
                          {m.type.toUpperCase()} · {m.maskedValue}
                        </small>
                      </span>
                      <div className="cp-btns" style={{ gap: 6 }}>
                        {m.isDefault ? (
                          <span className="cp-chip">Default</span>
                        ) : (
                          <button
                            type="button"
                            className="cp-text-btn"
                            style={{ fontSize: 12.5 }}
                            onClick={() => handleDefaultMethod(m.id)}
                          >
                            Set default
                          </button>
                        )}
                        <button
                          type="button"
                          className="cp-icon-btn"
                          aria-label="Remove payment method"
                          onClick={() => handleRemoveMethod(m.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="cp-panel">
              <div className="cp-panel-title">
                <h2>Billing address</h2>
                <button type="button" className="cp-text-btn" onClick={() => setAddressOpen(true)}>
                  <Pencil size={14} aria-hidden="true" /> Edit
                </button>
              </div>
              <p style={{ fontSize: 14 }}>
                <b style={{ color: 'var(--cp-ink)' }}>{details.legalName || user?.name}</b>
                <br />
                {addressLine || 'No billing address saved yet.'}
                <br />
                {details.email || user?.email}
              </p>
            </section>
          </div>

          <section className="cp-panel">
            <div className="cp-panel-title">
              <h2>Receipts</h2>
              <span className="cp-chip gray">{invoices.length}</span>
            </div>
            {invoices.length === 0 ? (
              <p style={{ fontSize: 14 }}>Your demo billing receipts will appear here.</p>
            ) : (
              <div>
                {invoices.map((inv) => (
                  <div key={inv.id} className="cp-line-row">
                    <span className="cp-glyph">
                      <ReceiptText size={19} aria-hidden="true" />
                    </span>
                    <span className="cp-rowtext">
                      <strong>
                        #{inv.invoiceCode} · {formatMoney(inv.total)}
                      </strong>
                      <small>
                        {formatDateIN(inv.paidAt, true)} · {inv.paymentMethodLabel || 'Demo method'}
                      </small>
                    </span>
                    <div className="cp-btns" style={{ gap: 4 }}>
                      <button
                        type="button"
                        className="cp-icon-btn"
                        aria-label={`View invoice ${inv.invoiceCode}`}
                        onClick={() => setSelectedInvoice(inv)}
                      >
                        <Printer size={16} />
                      </button>
                      <button
                        type="button"
                        className="cp-icon-btn"
                        aria-label={`Download receipt ${inv.invoiceCode}`}
                        onClick={() => downloadInvoiceReceipt(inv, details)}
                      >
                        <Download size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Edit Address Modal */}
      {addressOpen && (
        <CustomerModal title="Billing address" onClose={() => setAddressOpen(false)}>
          <form onSubmit={handleSaveAddress}>
            <div className="cp-fields">
              <label className="cp-field long">
                Full name
                <input
                  required
                  value={details.legalName}
                  onChange={(e) => setDetails((p) => ({ ...p, legalName: e.target.value }))}
                />
              </label>
              <label className="cp-field long">
                Billing email
                <input
                  type="email"
                  required
                  value={details.email}
                  onChange={(e) => setDetails((p) => ({ ...p, email: e.target.value }))}
                />
              </label>
              <label className="cp-field long">
                Street address
                <input
                  value={details.address}
                  onChange={(e) => setDetails((p) => ({ ...p, address: e.target.value }))}
                />
              </label>
              <label className="cp-field">
                City
                <input
                  value={details.city}
                  onChange={(e) => setDetails((p) => ({ ...p, city: e.target.value }))}
                />
              </label>
              <label className="cp-field">
                State
                <input
                  value={details.state}
                  onChange={(e) => setDetails((p) => ({ ...p, state: e.target.value }))}
                />
              </label>
              <label className="cp-field">
                PIN code
                <input
                  maxLength={12}
                  value={details.pincode}
                  onChange={(e) => setDetails((p) => ({ ...p, pincode: e.target.value }))}
                />
              </label>
            </div>
            <div className="cp-btns cp-form-actions">
              <button type="button" className="cp-btn" onClick={() => setAddressOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="cp-btn primary">
                Save address
              </button>
            </div>
          </form>
        </CustomerModal>
      )}

      {/* Add Payment Method Modal */}
      {methodOpen && (
        <CustomerModal title="Add payment method (demo)" onClose={() => setMethodOpen(false)}>
          <form onSubmit={handleAddMethod}>
            <div className="cp-notice">
              <Info size={16} aria-hidden="true" />
              <span>Only masked UPI handles &amp; last 4 card digits are stored — never full card numbers.</span>
            </div>
            <label className="cp-field">
              Method type
              <select
                value={methodType}
                onChange={(e) => {
                  setMethodType(e.target.value)
                  setMethodValue('')
                }}
              >
                <option value="upi">UPI AutoPay ID</option>
                <option value="card">Card (last 4 digits only)</option>
              </select>
            </label>
            <label className="cp-field">
              Nickname
              <input
                placeholder={methodType === 'upi' ? 'Personal UPI' : 'HDFC Visa'}
                value={methodLabel}
                onChange={(e) => setMethodLabel(e.target.value)}
              />
            </label>
            <label className="cp-field">
              {methodType === 'upi' ? 'UPI ID' : 'Last 4 digits'}
              <input
                required
                maxLength={methodType === 'upi' ? 60 : 4}
                placeholder={methodType === 'upi' ? 'name@upi' : '4242'}
                value={methodValue}
                onChange={(e) => setMethodValue(e.target.value)}
              />
            </label>
            {methodError && (
              <div className="cp-notice warn">
                <Info size={16} />
                <span>{methodError}</span>
              </div>
            )}
            <div className="cp-btns cp-form-actions">
              <button type="button" className="cp-btn" onClick={() => setMethodOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="cp-btn primary">
                Save method
              </button>
            </div>
          </form>
        </CustomerModal>
      )}

      {/* Invoice Preview Modal */}
      {selectedInvoice && (
        <CustomerModal title="Receipt preview" onClose={() => setSelectedInvoice(null)}>
          <div className="cp-split" style={{ marginTop: 0 }}>
            <div>
              <strong style={{ fontSize: 18 }}>EarlyStage.in</strong>
              <p style={{ fontSize: 13 }}>Receipt #{selectedInvoice.invoiceCode}</p>
            </div>
            <span className="cp-chip">{selectedInvoice.status}</span>
          </div>
          <p style={{ fontSize: 13.5, marginTop: 10 }}>
            Billed to: <b style={{ color: 'var(--cp-ink)' }}>{details.legalName || user?.name}</b>
            {addressLine ? <><br />{addressLine}</> : null}
          </p>
          <hr className="cp-hr" />
          <div className="cp-split">
            <span>{selectedInvoice.description}</span>
            <strong>{formatMoney(selectedInvoice.subtotal)}</strong>
          </div>
          {Number(selectedInvoice.gstAmount) > 0 && (
            <div className="cp-split">
              <span>GST (18% incl.)</span>
              <strong>{formatMoney(selectedInvoice.gstAmount)}</strong>
            </div>
          )}
          <div className="cp-split">
            <span>Total</span>
            <strong>{formatMoney(selectedInvoice.total)}</strong>
          </div>
          <div className="cp-btns cp-form-actions">
            <button type="button" className="cp-btn" onClick={() => window.print()}>
              <Printer size={15} /> Print / PDF
            </button>
            <button
              type="button"
              className="cp-btn primary"
              onClick={() => downloadInvoiceReceipt(selectedInvoice, details)}
            >
              <Download size={15} /> Download
            </button>
          </div>
        </CustomerModal>
      )}
    </div>
  )
}
