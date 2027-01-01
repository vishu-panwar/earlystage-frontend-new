import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileCheck2,
  Lock,
  Scale,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { brandCommerceApi } from '../../api/brandCommerceApi'
import { useMarketplace } from '../../hooks/useMarketplace'

const DEFAULT_OPTIONS = {
  paymentProviders: ['Razorpay', 'Cashfree', 'PhonePe PG', 'PayU', 'Stripe', 'Direct UPI / Payment Page'],
  shippingProviders: ['India Post (Speed Post / Parcel)', 'Shiprocket', 'Delhivery', 'Blue Dart', 'DTDC', 'Self-Ship / Local Courier'],
  entityTypes: ['Proprietorship', 'Partnership', 'LLP', 'Private Limited', 'One Person Company (OPC)', 'Unregistered / Individual'],
  taxRates: [0, 5, 12, 18, 28],
}

const TABS = [
  { id: 'legal', label: 'Legal & Seller Disclosures', icon: Scale },
  { id: 'compliance', label: 'Registrations & GST', icon: FileCheck2 },
  { id: 'payment', label: 'Direct Payments (0% Fee)', icon: CreditCard },
  { id: 'shipping', label: 'Shipping & Delivery', icon: Truck },
]

export function BrandBusinessProfilePage() {
  const { showToast } = useMarketplace()
  const [tab, setTab] = useState('legal')
  const [options, setOptions] = useState(DEFAULT_OPTIONS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [payment, setPayment] = useState({
    enabled: false,
    provider: 'Razorpay',
    paymentLink: '',
    upiId: '',
    publicKeyId: '',
  })

  const [shipping, setShipping] = useState({
    provider: 'India Post (Speed Post / Parcel)',
    apiBaseUrl: '',
    trackingBaseUrl: 'https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx',
    apiKey: '',
    apiKeyMasked: '',
    pickupPincode: '',
    originCity: '',
    flatFee: 49,
    freeThreshold: 999,
    dispatchSla: '1–2 business days',
  })

  const [compliance, setCompliance] = useState({
    legalName: '',
    entityType: 'Proprietorship',
    gstRegistered: false,
    gstin: '',
    defaultTaxRate: 0,
    taxInclusive: true,
    udyamNo: '',
    cinNo: '',
    fssaiNo: '',
    dpiitNo: '',
    trademarkNo: '',
    otherLicences: '',
    verificationStatus: 'Self-Declared',
  })

  const [legal, setLegal] = useState({
    signatoryName: '',
    grievanceOfficerName: '',
    grievanceEmail: '',
    supportPhone: '',
    registeredAddress: '',
    countryOfOrigin: 'India',
    returnPolicy: '7-day replacement for damaged items',
    declarationAccepted: false,
    declarationAcceptedAt: null,
  })

  useEffect(() => {
    let active = true
    brandCommerceApi
      .get()
      .then((res) => {
        if (!active) return
        if (res.options) setOptions(res.options)
        const cfg = res.config || {}
        if (cfg.payment) setPayment((p) => ({ ...p, ...cfg.payment }))
        if (cfg.shipping) setShipping((s) => ({ ...s, ...cfg.shipping, apiKey: '' }))
        if (cfg.compliance) setCompliance((c) => ({ ...c, ...cfg.compliance }))
        if (cfg.legal) setLegal((l) => ({ ...l, ...cfg.legal }))
        setLoading(false)
      })
      .catch(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const saveTab = async (e, kind) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      let res
      if (kind === 'legal') {
        res = await brandCommerceApi.saveLegal(legal)
        setLegal((l) => ({ ...l, ...res.config.legal }))
        showToast('Legal disclosures & declaration saved.', 'success')
      } else if (kind === 'compliance') {
        res = await brandCommerceApi.saveCompliance(compliance)
        setCompliance((c) => ({ ...c, ...res.config.compliance }))
        showToast('Registrations, licences & GST rules saved.', 'success')
      } else if (kind === 'payment') {
        res = await brandCommerceApi.savePayment(payment)
        setPayment((p) => ({ ...p, ...res.config.payment }))
        showToast('Direct payment settings saved (0% EarlyStage fee).', 'success')
      } else if (kind === 'shipping') {
        res = await brandCommerceApi.saveShipping(shipping)
        setShipping((s) => ({ ...s, ...res.config.shipping, apiKey: '' }))
        showToast('Shipping & delivery integration saved.', 'success')
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save changes.')
    } finally {
      setSaving(false)
    }
  }

  const clearShippingKey = async () => {
    try {
      const res = await brandCommerceApi.saveShipping({ ...shipping, apiKey: '', clearApiKey: true })
      setShipping((s) => ({ ...s, ...res.config.shipping, apiKey: '' }))
      showToast('Encrypted shipping API key removed.', 'info')
    } catch {
      showToast('Could not remove key.', 'error')
    }
  }

  // Readiness progress across the 4 tabs
  const checks = [
    Boolean(legal.grievanceOfficerName && legal.grievanceEmail && legal.declarationAccepted),
    Boolean(compliance.legalName && (!compliance.gstRegistered || compliance.gstin)),
    Boolean(payment.enabled && (payment.paymentLink || payment.upiId)),
    Boolean(shipping.provider && shipping.originCity),
  ]
  const doneCount = checks.filter(Boolean).length

  if (loading) {
    return (
      <div className="anim-in">
        <div className="bp-panel" style={{ height: 260, opacity: 0.6 }} />
      </div>
    )
  }

  return (
    <div className="anim-in bp-settings-block" style={{ maxWidth: 1080 }}>
      <div className="bp-page-head">
        <div>
          <h1>Brand Profile &amp; Commerce Setup</h1>
          <p>
            Configure legal seller disclosures, registrations/GST, 0%-fee direct
            payment links, and India Post or courier integrations.
          </p>
        </div>
        <Link to="/brand/registry" className="bp-btn sm">
          Public Brand Page <ExternalLink size={14} aria-hidden="true" />
        </Link>
      </div>

      {/* Status & Readiness KPIs */}
      <section className="bp-billing-stats" aria-label="Brand profile readiness">
        <div className="bp-panel" style={{ padding: '18px 20px' }}>
          <small>Platform fee</small>
          <h2 style={{ color: 'var(--bp-green, #07805b)' }}>0%</h2>
        </div>
        <div className="bp-panel" style={{ padding: '18px 20px' }}>
          <small>Setup complete</small>
          <h2>{doneCount} / 4</h2>
        </div>
        <div className="bp-panel" style={{ padding: '18px 20px' }}>
          <small>Verification</small>
          <h2
            style={{
              fontSize: 20,
              color: compliance.verificationStatus === 'Verified' ? '#07805b' : '#9a6800',
            }}
          >
            {compliance.verificationStatus}
          </h2>
        </div>
        <div className="bp-panel" style={{ padding: '18px 20px' }}>
          <small>GST status</small>
          <h2 style={{ fontSize: 20 }}>
            {compliance.gstRegistered ? `${compliance.defaultTaxRate}% GST` : 'Non-GST'}
          </h2>
        </div>
      </section>

      {/* Clean Brand Portal Pill Tabs */}
      <div
        className="bp-filters"
        role="tablist"
        aria-label="Brand profile sections"
        style={{ marginBottom: 18 }}
      >
        {TABS.map((t, idx) => {
          const Icon = t.icon
          const active = tab === t.id
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`bp-filter${active ? ' selected' : ''}`}
              onClick={() => {
                setTab(t.id)
                setError('')
              }}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{t.label}</span>
              {checks[idx] && (
                <CheckCircle2
                  size={14}
                  color={active ? '#7ef3c4' : '#07805b'}
                  aria-label="Configured"
                />
              )}
            </button>
          )
        })}
      </div>

      {error && (
        <div className="auth-alert" role="alert" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      {/* TAB 1: Legal & Consumer Protection (E-Commerce) Rules, 2020 */}
      {tab === 'legal' && (
        <form className="bp-panel" onSubmit={(e) => saveTab(e, 'legal')} style={{ display: 'grid', gap: 18 }}>
          <div className="bp-panel-title" style={{ marginBottom: 0 }}>
            <div>
              <h2>
                <Scale size={19} aria-hidden="true" />
                Legal &amp; Seller Disclosures
              </h2>
              <p style={{ fontSize: 13.5, marginTop: 4 }}>
                Structured per India’s <strong>Consumer Protection (E-Commerce) Rules, 2020</strong> so shoppers can see your grievance contact, origin, and return terms.
              </p>
            </div>
            {legal.declarationAccepted && (
              <span className="bp-chip">
                <BadgeCheck size={12} aria-hidden="true" /> Declared
              </span>
            )}
          </div>

          <div className="bp-fields">
            <label className="bp-field" htmlFor="lg-sig">
              Authorized signatory name
              <input id="lg-sig" placeholder="Founder / Director name" value={legal.signatoryName} onChange={(e) => setLegal((l) => ({ ...l, signatoryName: e.target.value }))} />
            </label>
            <label className="bp-field" htmlFor="lg-origin">
              Country of origin
              <input id="lg-origin" value={legal.countryOfOrigin} onChange={(e) => setLegal((l) => ({ ...l, countryOfOrigin: e.target.value }))} />
            </label>
            <label className="bp-field" htmlFor="lg-go">
              Grievance Officer name
              <input id="lg-go" placeholder="Name for customer escalations" value={legal.grievanceOfficerName} onChange={(e) => setLegal((l) => ({ ...l, grievanceOfficerName: e.target.value }))} />
            </label>
            <label className="bp-field" htmlFor="lg-go-email">
              Grievance Officer email
              <input id="lg-go-email" type="email" placeholder="grievance@yourbrand.in" value={legal.grievanceEmail} onChange={(e) => setLegal((l) => ({ ...l, grievanceEmail: e.target.value }))} />
            </label>
            <label className="bp-field" htmlFor="lg-phone">
              Customer support phone
              <input id="lg-phone" placeholder="+91 98XXXXXXXX" value={legal.supportPhone} onChange={(e) => setLegal((l) => ({ ...l, supportPhone: e.target.value }))} />
            </label>
            <label className="bp-field" htmlFor="lg-return">
              Return / Refund policy summary
              <input id="lg-return" placeholder="e.g. 7-day replacement for damaged items" value={legal.returnPolicy} onChange={(e) => setLegal((l) => ({ ...l, returnPolicy: e.target.value }))} />
            </label>
            <label className="bp-field long" htmlFor="lg-addr">
              Registered business address (public seller disclosure)
              <input id="lg-addr" placeholder="Full office / studio address, City, State, Pincode" value={legal.registeredAddress} onChange={(e) => setLegal((l) => ({ ...l, registeredAddress: e.target.value }))} />
            </label>
          </div>

          <div className="bp-notice warn" style={{ margin: 0, flexDirection: 'column', gap: 6 }}>
            <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13.5, cursor: 'pointer', fontWeight: 500 }}>
              <input
                type="checkbox"
                checked={legal.declarationAccepted}
                onChange={(e) => setLegal((l) => ({ ...l, declarationAccepted: e.target.checked }))}
                style={{ marginTop: 3, accentColor: '#205bef' }}
              />
              <span>
                <strong>Seller Responsibility Declaration:</strong> I confirm that
                all registration numbers, tax rates, pricing, and policies are
                accurate. EarlyStage.in acts solely as a zero-commission
                discovery intermediary and does not collect order funds, hold
                inventory, or provide tax/legal advice. My brand is solely
                responsible for GST remittance, fulfillment, refunds, and
                statutory compliance (including DPDP Act, 2023 &amp; E-Commerce
                Rules, 2020).
              </span>
            </label>
            {legal.declarationAcceptedAt && (
              <span style={{ fontSize: 12, paddingLeft: 26 }}>
                Accepted on {new Date(legal.declarationAcceptedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <small>
              Note: Structured for compliance readiness — consult a CA / lawyer for final policy review.
            </small>
            <button type="submit" className="bp-btn primary sm" disabled={saving}>
              {saving ? 'Saving…' : 'Save Legal Profile'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: Registrations, Licences & GST */}
      {tab === 'compliance' && (
        <form className="bp-panel" onSubmit={(e) => saveTab(e, 'compliance')} style={{ display: 'grid', gap: 18 }}>
          <div className="bp-panel-title" style={{ marginBottom: 0 }}>
            <div>
              <h2>
                <Building2 size={19} aria-hidden="true" />
                Registrations, Licences &amp; GST Tax Rules
              </h2>
              <p style={{ fontSize: 13.5, marginTop: 4 }}>
                Displayed as trust badges on your permanent Brand Registry page
                and applied automatically during Customer Cart &amp; Checkout.
              </p>
            </div>
            <span className={`bp-chip ${compliance.verificationStatus === 'Verified' ? '' : 'gold'}`}>
              {compliance.verificationStatus}
            </span>
          </div>

          <div className="bp-fields">
            <label className="bp-field" htmlFor="cp-legal">
              Legal business name
              <input id="cp-legal" placeholder="e.g. Kalyan Botanicals Pvt Ltd" value={compliance.legalName} onChange={(e) => setCompliance((c) => ({ ...c, legalName: e.target.value }))} />
            </label>
            <label className="bp-field" htmlFor="cp-entity">
              Entity type
              <select id="cp-entity" value={compliance.entityType} onChange={(e) => setCompliance((c) => ({ ...c, entityType: e.target.value }))}>
                {options.entityTypes.map((et) => <option key={et} value={et}>{et}</option>)}
              </select>
            </label>
          </div>

          <div style={{ padding: 16, borderRadius: 14, background: '#f7f8fb', border: '1px solid #e6e7eb', display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 650, cursor: 'pointer' }}>
                <input type="checkbox" checked={compliance.gstRegistered} onChange={(e) => setCompliance((c) => ({ ...c, gstRegistered: e.target.checked }))} style={{ accentColor: '#205bef' }} />
                GST Registered Business
              </label>
              {compliance.gstRegistered && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, cursor: 'pointer' }}>
                  <input type="checkbox" checked={compliance.taxInclusive} onChange={(e) => setCompliance((c) => ({ ...c, taxInclusive: e.target.checked }))} style={{ accentColor: '#205bef' }} />
                  Prices are GST-inclusive
                </label>
              )}
            </div>
            {compliance.gstRegistered && (
              <div className="bp-fields">
                <label className="bp-field" htmlFor="cp-gst" style={{ marginBottom: 0 }}>
                  GSTIN (15 characters)
                  <input id="cp-gst" maxLength={15} placeholder="08AAAAA0000A1Z5" value={compliance.gstin} onChange={(e) => setCompliance((c) => ({ ...c, gstin: e.target.value.toUpperCase() }))} />
                </label>
                <label className="bp-field" htmlFor="cp-rate" style={{ marginBottom: 0 }}>
                  Default GST rate
                  <select id="cp-rate" value={compliance.defaultTaxRate} onChange={(e) => setCompliance((c) => ({ ...c, defaultTaxRate: Number(e.target.value) }))}>
                    {options.taxRates.map((r) => <option key={r} value={r}>{r}% GST</option>)}
                  </select>
                </label>
              </div>
            )}
          </div>

          <div className="bp-fields">
            <label className="bp-field" htmlFor="cp-udyam">
              MSME / Udyam No.
              <input id="cp-udyam" placeholder="UDYAM-RJ-17-0000000" value={compliance.udyamNo} onChange={(e) => setCompliance((c) => ({ ...c, udyamNo: e.target.value.toUpperCase() }))} />
            </label>
            <label className="bp-field" htmlFor="cp-dpiit">
              DPIIT Startup India No.
              <input id="cp-dpiit" placeholder="DIPP00000" value={compliance.dpiitNo} onChange={(e) => setCompliance((c) => ({ ...c, dpiitNo: e.target.value.toUpperCase() }))} />
            </label>
            <label className="bp-field" htmlFor="cp-fssai">
              FSSAI Licence (14 digits)
              <input id="cp-fssai" maxLength={14} placeholder="10020000000000" value={compliance.fssaiNo} onChange={(e) => setCompliance((c) => ({ ...c, fssaiNo: e.target.value }))} />
            </label>
            <label className="bp-field" htmlFor="cp-tm">
              Trademark App / Reg No.
              <input id="cp-tm" placeholder="TM-0000000" value={compliance.trademarkNo} onChange={(e) => setCompliance((c) => ({ ...c, trademarkNo: e.target.value.toUpperCase() }))} />
            </label>
            <label className="bp-field" htmlFor="cp-cin">
              CIN / LLPIN (optional)
              <input id="cp-cin" placeholder="U00000RJ2024PTC000000" value={compliance.cinNo} onChange={(e) => setCompliance((c) => ({ ...c, cinNo: e.target.value.toUpperCase() }))} />
            </label>
            <label className="bp-field" htmlFor="cp-other">
              Other Licences (BIS, ISO, Ayush)
              <input id="cp-other" placeholder="e.g. ISO 9001:2015, Organic" value={compliance.otherLicences} onChange={(e) => setCompliance((c) => ({ ...c, otherLicences: e.target.value }))} />
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="bp-btn primary sm" disabled={saving}>
              {saving ? 'Saving…' : 'Save Registrations & GST'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: Direct Payments (0% EarlyStage Fee) */}
      {tab === 'payment' && (
        <form className="bp-panel" onSubmit={(e) => saveTab(e, 'payment')} style={{ display: 'grid', gap: 18 }}>
          <div className="bp-panel-title" style={{ marginBottom: 0 }}>
            <div>
              <h2>
                <CreditCard size={19} aria-hidden="true" />
                Direct Payment Collection (0% Commission)
              </h2>
              <p style={{ fontSize: 13.5, marginTop: 4 }}>
                Collect customer payments straight into your own Razorpay, Cashfree,
                PhonePe, Stripe, or UPI account — ₹0 commission charged by EarlyStage.
              </p>
            </div>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13.5, fontWeight: 650, cursor: 'pointer' }}>
              <input type="checkbox" checked={payment.enabled} onChange={(e) => setPayment((p) => ({ ...p, enabled: e.target.checked }))} style={{ accentColor: '#205bef' }} />
              Active for checkout
            </label>
          </div>

          <div className="bp-fields">
            <label className="bp-field" htmlFor="pm-provider">
              Payment aggregator
              <select id="pm-provider" value={payment.provider} onChange={(e) => setPayment((p) => ({ ...p, provider: e.target.value }))}>
                {options.paymentProviders.map((pr) => <option key={pr} value={pr}>{pr}</option>)}
              </select>
            </label>
            <label className="bp-field" htmlFor="pm-upi">
              Direct UPI ID (optional)
              <input id="pm-upi" placeholder="yourbrand@okhdfcbank" value={payment.upiId} onChange={(e) => setPayment((p) => ({ ...p, upiId: e.target.value }))} />
            </label>
            <label className="bp-field long" htmlFor="pm-link">
              Payment Aggregator Link / Hosted Checkout URL (HTTPS)
              <input id="pm-link" type="url" placeholder="https://rzp.io/l/your-brand-checkout" value={payment.paymentLink} onChange={(e) => setPayment((p) => ({ ...p, paymentLink: e.target.value }))} />
            </label>
            <label className="bp-field long" htmlFor="pm-key">
              Public Merchant Key ID (optional — never enter secret keys)
              <input id="pm-key" placeholder="rzp_live_xxxxxxxx" value={payment.publicKeyId} onChange={(e) => setPayment((p) => ({ ...p, publicKeyId: e.target.value }))} />
            </label>
          </div>

          <div className="bp-notice" style={{ margin: 0 }}>
            <ShieldCheck size={17} style={{ flexShrink: 0 }} aria-hidden="true" />
            <span>
              <strong>Zero-Custody Architecture:</strong> EarlyStage does not
              process, hold, or deduct commission from customer order funds.
              Buyers pay directly via your verified HTTPS payment link or UPI ID.
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="bp-btn primary sm" disabled={saving}>
              {saving ? 'Saving…' : 'Save Payment Settings'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: Shipping & Delivery Integration */}
      {tab === 'shipping' && (
        <form className="bp-panel" onSubmit={(e) => saveTab(e, 'shipping')} style={{ display: 'grid', gap: 18 }}>
          <div className="bp-panel-title" style={{ marginBottom: 0 }}>
            <div>
              <h2>
                <Truck size={19} aria-hidden="true" />
                Shipping &amp; Delivery Integration (0% Markup)
              </h2>
              <p style={{ fontSize: 13.5, marginTop: 4 }}>
                Connect India Post (Speed Post / Business Parcel), Shiprocket,
                Delhivery, Blue Dart, or your own courier rates &amp; tracking portal.
              </p>
            </div>
            <span className="bp-chip">AES-256 Encrypted</span>
          </div>

          <div className="bp-fields">
            <label className="bp-field" htmlFor="sh-provider">
              Courier / Postal provider
              <select id="sh-provider" value={shipping.provider} onChange={(e) => setShipping((s) => ({ ...s, provider: e.target.value }))}>
                {options.shippingProviders.map((pr) => <option key={pr} value={pr}>{pr}</option>)}
              </select>
            </label>
            <label className="bp-field" htmlFor="sh-sla">
              Dispatch timeline
              <input id="sh-sla" placeholder="1–2 business days" value={shipping.dispatchSla} onChange={(e) => setShipping((s) => ({ ...s, dispatchSla: e.target.value }))} />
            </label>
            <label className="bp-field" htmlFor="sh-fee">
              Flat shipping fee (₹)
              <input id="sh-fee" type="number" min={0} max={5000} value={shipping.flatFee} onChange={(e) => setShipping((s) => ({ ...s, flatFee: e.target.value }))} />
            </label>
            <label className="bp-field" htmlFor="sh-free">
              Free shipping above (₹)
              <input id="sh-free" type="number" min={0} max={100000} value={shipping.freeThreshold} onChange={(e) => setShipping((s) => ({ ...s, freeThreshold: e.target.value }))} />
            </label>
            <label className="bp-field" htmlFor="sh-city">
              Origin city
              <input id="sh-city" placeholder="e.g. Jaipur" value={shipping.originCity} onChange={(e) => setShipping((s) => ({ ...s, originCity: e.target.value }))} />
            </label>
            <label className="bp-field" htmlFor="sh-pin">
              Pickup pincode
              <input id="sh-pin" placeholder="302001" value={shipping.pickupPincode} onChange={(e) => setShipping((s) => ({ ...s, pickupPincode: e.target.value }))} />
            </label>
            <label className="bp-field long" htmlFor="sh-track">
              Tracking Portal URL (shown to customers with AWB / Speed Post #)
              <input id="sh-track" type="url" value={shipping.trackingBaseUrl} onChange={(e) => setShipping((s) => ({ ...s, trackingBaseUrl: e.target.value }))} />
            </label>
            <label className="bp-field" htmlFor="sh-api">
              Courier API Base URL (optional, HTTPS)
              <input id="sh-api" type="url" placeholder="https://apiv2.shiprocket.in/v1/external" value={shipping.apiBaseUrl} onChange={(e) => setShipping((s) => ({ ...s, apiBaseUrl: e.target.value }))} />
            </label>
            <label className="bp-field" htmlFor="sh-key">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Lock size={13} aria-hidden="true" />
                API Token / Key (encrypted at rest)
              </span>
              <span style={{ display: 'flex', gap: 8 }}>
                <input
                  id="sh-key"
                  type="password"
                  placeholder={shipping.apiKeyMasked ? `Saved: ${shipping.apiKeyMasked}` : 'Optional API key'}
                  value={shipping.apiKey}
                  onChange={(e) => setShipping((s) => ({ ...s, apiKey: e.target.value }))}
                  style={{ flex: 1 }}
                />
                {shipping.apiKeyMasked && (
                  <button type="button" className="bp-btn danger sm" onClick={clearShippingKey}>
                    Clear
                  </button>
                )}
              </span>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="bp-btn primary sm" disabled={saving}>
              {saving ? 'Saving…' : 'Save Shipping Settings'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
