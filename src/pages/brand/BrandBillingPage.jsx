import {
  CalendarClock,
  Check,
  Coins,
  CreditCard,
  Download,
  Info,
  Plus,
  Printer,
  ReceiptText,
  RefreshCw,
  Smartphone,
  Trash2,
  Wallet,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { billingApi } from '../../api/billingApi'
import { BrandModal } from '../../components/brand/BrandModal'
import { useAuth } from '../../hooks/useAuth'
import { useMarketplace } from '../../hooks/useMarketplace'
import { downloadInvoiceReceipt, formatDateIN } from '../../utils/customerPortalHelpers'
import { formatMoney } from '../../utils/helpers'

export function BrandBillingPage() {
  const { user } = useAuth()
  const { showToast } = useMarketplace()

  const [loading, setLoading] = useState(true)
  const [plans, setPlans] = useState([])
  const [profile, setProfile] = useState(null)
  const [invoices, setInvoices] = useState([])
  const [cycle, setCycle] = useState('monthly')
  const [saving, setSaving] = useState(false)

  const [recharge, setRecharge] = useState({ enabled: false, threshold: 500, topupAmount: 1000 })
  const [details, setDetails] = useState({
    legalName: '',
    gstin: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  })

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
    if (data.profile?.tokenAutoRecharge) setRecharge(data.profile.tokenAutoRecharge)
    setDetails({
      legalName: data.profile?.billingDetails?.legalName || user?.name || '',
      gstin: data.profile?.billingDetails?.gstin || '',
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
      .get('brand')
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
      applyData(await billingApi.get('brand'))
      showToast('Billing refreshed.', 'info')
    } catch {
      showToast('Could not refresh billing data.', 'error')
    }
  }

  const handlePlan = async (planId) => {
    setSaving(true)
    try {
      await billingApi.switchPlan({ portal: 'brand', planId, billingCycle: cycle })
      applyData(await billingApi.get('brand'))
      showToast('Brand subscription updated (demo).', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update plan.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleAutopay = async () => {
    if (!profile?.planPrice) return
    try {
      await billingApi.updateAutopay({ portal: 'brand', autopayEnabled: !profile.autopayEnabled })
      applyData(await billingApi.get('brand'))
      showToast(!profile.autopayEnabled ? 'AutoPay enabled.' : 'AutoPay paused.', 'info')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not update AutoPay.', 'error')
    }
  }

  const handleSaveRecharge = async (e) => {
    e.preventDefault()
    try {
      await billingApi.updateAutopay({
        portal: 'brand',
        tokenAutoRecharge: {
          enabled: Boolean(recharge.enabled),
          threshold: Number(recharge.threshold),
          topupAmount: Number(recharge.topupAmount),
        },
      })
      applyData(await billingApi.get('brand'))
      showToast('Token auto-recharge rule saved.', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not save auto-recharge rule.', 'error')
    }
  }

  const handleSaveDetails = async (e) => {
    e.preventDefault()
    try {
      const res = await billingApi.updateDetails({ portal: 'brand', ...details })
      setProfile(res.profile)
      showToast('Business billing details saved.', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not save billing details.', 'error')
    }
  }

  const handleAddMethod = async (e) => {
    e.preventDefault()
    setMethodError('')
    try {
      const res = await billingApi.addMethod({
        portal: 'brand',
        type: methodType,
        label: methodLabel.trim() || (methodType === 'upi' ? 'Business UPI' : 'Card'),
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

  if (loading) {
    return <div className="bp-panel" style={{ minHeight: 220, opacity: 0.65 }}>Loading billing…</div>
  }

  const spent = invoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + Number(i.total || 0), 0)
  const methods = profile?.paymentMethods || []
  const renew = profile?.planPrice || 0

  return (
    <div className="anim-in">
      <div className="bp-page-head">
        <div>
          <h1>Payments &amp; billing</h1>
          <p>Manage your plan, renewal settings, token auto-recharge and invoices.</p>
        </div>
        <div className="bp-btns">
          <button type="button" className="bp-btn" onClick={reloadBilling}>
            <RefreshCw size={16} aria-hidden="true" />
            Refresh
          </button>
          <Link to="/brand/wallet" className="bp-btn primary">
            <Wallet size={16} aria-hidden="true" />
            Token wallet
          </Link>
        </div>
      </div>

      <div className="bp-billing-stats">
        <div className="bp-panel"><p>Active plan</p><h2>{profile?.planName || 'Starter'}</h2></div>
        <div className="bp-panel"><p>AutoPay</p><h2>{profile?.autopayEnabled ? 'On' : 'Off'}</h2></div>
        <div className="bp-panel"><p>Upcoming dues</p><h2>{formatMoney(profile?.autopayEnabled ? renew : 0)}</h2></div>
        <div className="bp-panel"><p>Total billed · demo</p><h2>{formatMoney(spent)}</h2></div>
      </div>

      <div className="bp-stack">
        <section className="bp-panel">
          <div className="bp-panel-title" style={{ flexWrap: 'wrap' }}>
            <h2>Brand subscriptions</h2>
            <div className="bp-filters">
              {[['monthly', 'Monthly'], ['yearly', 'Yearly · Save 2 months']].map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={`bp-filter ${cycle === val ? 'selected' : ''}`}
                  aria-pressed={cycle === val}
                  onClick={() => setCycle(val)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bp-plans">
            {plans.map((plan) => {
              const isCurrent = profile?.planId === plan.id && (plan.monthlyPrice === 0 || profile?.billingCycle === cycle)
              const price = cycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice
              return (
                <article key={plan.id} className={`bp-plan ${plan.id === 'growth' ? 'paid' : ''}`}>
                  <div className="bp-split" style={{ marginTop: 0 }}>
                    <h3>{plan.name}</h3>
                    {isCurrent ? <span className="bp-chip">Active</span> : plan.badge ? <span className="bp-chip gold">{plan.badge}</span> : null}
                  </div>
                  <div className="bp-plan-price">
                    {price === 0 ? 'Free' : <>{formatMoney(price)} <small>/ {cycle === 'yearly' ? 'year' : 'month'}</small></>}
                  </div>
                  <ul>
                    {(plan.features || []).map((f) => (
                      <li key={f}><Check size={16} aria-hidden="true" /><span>{f}</span></li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    disabled={saving || isCurrent}
                    className={`bp-btn full ${plan.id !== 'starter' ? 'primary' : ''}`}
                    onClick={() => handlePlan(plan.id)}
                  >
                    {isCurrent ? 'Current plan' : `Select ${plan.name}`}
                  </button>
                </article>
              )
            })}
          </div>
          <p style={{ fontSize: 13, marginTop: 14 }}>
            Illustrative subscription prices include 18% GST. Demo billing creates no real charges.
          </p>
        </section>

        <div className="bp-cols">
          <div className="bp-stack">
            <section className="bp-panel">
              <div className="bp-panel-title"><h2>Upcoming payments &amp; AutoPay</h2></div>

              <div className="bp-line-row" style={{ paddingTop: 0 }}>
                <span className="bp-glyph"><CalendarClock size={18} /></span>
                <span className="bp-rowtext">
                  <strong>{profile?.autopayEnabled ? 'Next renewal' : 'Subscription AutoPay'}</strong>
                  <small>
                    {renew > 0
                      ? `${profile?.nextBillingAt ? formatDateIN(profile.nextBillingAt, true) : 'Pending'} · ${formatMoney(renew)}`
                      : 'Available on Growth or Scale plans.'}
                  </small>
                </span>
                <button
                  type="button"
                  disabled={!renew}
                  className="bp-switch"
                  role="switch"
                  aria-checked={Boolean(profile?.autopayEnabled)}
                  aria-label="Toggle AutoPay"
                  onClick={handleToggleAutopay}
                >
                  <span />
                </button>
              </div>

              <hr className="bp-hr" />

              <div className="bp-line-row">
                <span className="bp-glyph"><Coins size={18} /></span>
                <span className="bp-rowtext">
                  <strong>Token auto-recharge</strong>
                  <small>Automatically top up when balance drops below threshold.</small>
                </span>
                <button
                  type="button"
                  className="bp-switch"
                  role="switch"
                  aria-checked={Boolean(recharge.enabled)}
                  aria-label="Toggle token auto-recharge"
                  onClick={() => setRecharge((p) => ({ ...p, enabled: !p.enabled }))}
                >
                  <span />
                </button>
              </div>

              <form onSubmit={handleSaveRecharge} style={{ marginTop: 10 }}>
                <div className="bp-fields">
                  <label className="bp-field">
                    When tokens fall below
                    <input type="number" min={100} max={100000} value={recharge.threshold} onChange={(e) => setRecharge((p) => ({ ...p, threshold: e.target.value }))} />
                  </label>
                  <label className="bp-field">
                    Add tokens (₹ = TKN)
                    <input type="number" min={100} max={500000} value={recharge.topupAmount} onChange={(e) => setRecharge((p) => ({ ...p, topupAmount: e.target.value }))} />
                  </label>
                </div>
                <button type="submit" className="bp-btn sm">Save auto-recharge</button>
              </form>
            </section>

            <section className="bp-panel">
              <div className="bp-panel-title">
                <h2>Payment methods</h2>
                <button type="button" className="bp-text-btn" onClick={() => setMethodOpen(true)}>
                  <Plus size={15} /> Add
                </button>
              </div>
              {methods.length === 0 ? (
                <p style={{ fontSize: 14 }}>No saved payment methods yet.</p>
              ) : (
                methods.map((m) => (
                  <div key={m.id} className="bp-line-row">
                    <span className="bp-glyph">{m.type === 'upi' ? <Smartphone size={18} /> : <CreditCard size={18} />}</span>
                    <span className="bp-rowtext">
                      <strong>{m.label}</strong>
                      <small>{m.type.toUpperCase()} · {m.maskedValue}</small>
                    </span>
                    <div className="bp-btns" style={{ gap: 6 }}>
                      {m.isDefault ? (
                        <span className="bp-chip">Default</span>
                      ) : (
                        <button type="button" className="bp-text-btn" style={{ fontSize: 12.5 }} onClick={async () => setProfile((await billingApi.setDefaultMethod(m.id, 'brand')).profile)}>
                          Set default
                        </button>
                      )}
                      <button type="button" className="bp-icon-btn" aria-label="Remove method" onClick={async () => setProfile((await billingApi.removeMethod(m.id, 'brand')).profile)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </section>

            <section className="bp-panel">
              <div className="bp-panel-title">
                <h2>Invoices</h2>
                <span className="bp-chip gray">{invoices.length}</span>
              </div>
              {invoices.length === 0 ? (
                <p style={{ fontSize: 14 }}>Invoices appear after a token purchase or plan upgrade.</p>
              ) : (
                invoices.map((inv) => (
                  <div key={inv.id} className="bp-line-row">
                    <span className="bp-glyph"><ReceiptText size={18} /></span>
                    <span className="bp-rowtext">
                      <strong>#{inv.invoiceCode} · {formatMoney(inv.total)}</strong>
                      <small>{inv.description} · {formatDateIN(inv.paidAt, true)}</small>
                    </span>
                    <div className="bp-btns" style={{ gap: 4 }}>
                      <button type="button" className="bp-icon-btn" aria-label="View invoice" onClick={() => setSelectedInvoice(inv)}>
                        <Printer size={15} />
                      </button>
                      <button type="button" className="bp-icon-btn" aria-label="Download invoice" onClick={() => downloadInvoiceReceipt(inv, details)}>
                        <Download size={15} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </section>
          </div>

          <section className="bp-panel">
            <div className="bp-panel-title"><h2>Business billing details</h2></div>
            <form onSubmit={handleSaveDetails}>
              <label className="bp-field">
                Legal business name
                <input value={details.legalName} onChange={(e) => setDetails((p) => ({ ...p, legalName: e.target.value }))} />
              </label>
              <label className="bp-field">
                Invoice email
                <input type="email" value={details.email} onChange={(e) => setDetails((p) => ({ ...p, email: e.target.value }))} />
              </label>
              <label className="bp-field">
                GSTIN (optional, 15 chars)
                <input maxLength={15} placeholder="22AAAAA0000A1Z5" value={details.gstin} onChange={(e) => setDetails((p) => ({ ...p, gstin: e.target.value.toUpperCase() }))} />
              </label>
              <label className="bp-field">
                Billing address
                <input value={details.address} onChange={(e) => setDetails((p) => ({ ...p, address: e.target.value }))} />
              </label>
              <div className="bp-fields">
                <label className="bp-field">
                  City
                  <input value={details.city} onChange={(e) => setDetails((p) => ({ ...p, city: e.target.value }))} />
                </label>
                <label className="bp-field">
                  State
                  <input value={details.state} onChange={(e) => setDetails((p) => ({ ...p, state: e.target.value }))} />
                </label>
              </div>
              <label className="bp-field">
                PIN code
                <input maxLength={12} value={details.pincode} onChange={(e) => setDetails((p) => ({ ...p, pincode: e.target.value }))} />
              </label>
              <button type="submit" className="bp-btn primary">Save billing details</button>
            </form>
          </section>
        </div>
      </div>

      {methodOpen && (
        <BrandModal title="Add payment method (demo)" onClose={() => setMethodOpen(false)}>
          <form onSubmit={handleAddMethod}>
            <div className="bp-notice"><Info size={16} /><span>Only masked UPI handles &amp; card last-4 digits are stored.</span></div>
            <label className="bp-field">
              Method type
              <select value={methodType} onChange={(e) => { setMethodType(e.target.value); setMethodValue('') }}>
                <option value="upi">UPI AutoPay ID</option>
                <option value="card">Card (last 4 digits only)</option>
              </select>
            </label>
            <label className="bp-field">
              Nickname
              <input placeholder={methodType === 'upi' ? 'Business UPI' : 'HDFC Corporate'} value={methodLabel} onChange={(e) => setMethodLabel(e.target.value)} />
            </label>
            <label className="bp-field">
              {methodType === 'upi' ? 'UPI ID' : 'Last 4 digits'}
              <input required maxLength={methodType === 'upi' ? 60 : 4} placeholder={methodType === 'upi' ? 'brand@upi' : '4242'} value={methodValue} onChange={(e) => setMethodValue(e.target.value)} />
            </label>
            {methodError && <div className="bp-notice warn"><Info size={16} /><span>{methodError}</span></div>}
            <div className="bp-btns bp-form-actions">
              <button type="button" className="bp-btn" onClick={() => setMethodOpen(false)}>Cancel</button>
              <button type="submit" className="bp-btn primary">Save method</button>
            </div>
          </form>
        </BrandModal>
      )}

      {selectedInvoice && (
        <BrandModal title="Tax invoice preview" onClose={() => setSelectedInvoice(null)}>
          <div className="bp-split" style={{ marginTop: 0 }}>
            <div><strong style={{ fontSize: 18 }}>EarlyStage.in</strong><p style={{ fontSize: 13 }}>#{selectedInvoice.invoiceCode}</p></div>
            <span className="bp-chip">{selectedInvoice.status}</span>
          </div>
          <p style={{ fontSize: 13.5, marginTop: 8 }}>
            Billed to: <b>{details.legalName || user?.name}</b>
            {details.gstin ? ` · GSTIN ${details.gstin}` : ''}
          </p>
          <hr className="bp-hr" />
          <div className="bp-split"><span>{selectedInvoice.description}</span><strong>{formatMoney(selectedInvoice.subtotal)}</strong></div>
          {Number(selectedInvoice.gstAmount) > 0 && (
            <div className="bp-split"><span>GST (18% incl.)</span><strong>{formatMoney(selectedInvoice.gstAmount)}</strong></div>
          )}
          <div className="bp-split"><span>Total</span><strong>{formatMoney(selectedInvoice.total)}</strong></div>
          <div className="bp-btns bp-form-actions">
            <button type="button" className="bp-btn" onClick={() => window.print()}><Printer size={15} /> Print</button>
            <button type="button" className="bp-btn primary" onClick={() => downloadInvoiceReceipt(selectedInvoice, details)}><Download size={15} /> Download</button>
          </div>
        </BrandModal>
      )}
    </div>
  )
}
