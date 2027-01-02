import { ArrowLeft, ArrowRight, Crown, Info, MapPin, Minus, Pencil, Plus, ShoppingCart, Tag, Trash2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { validateCouponApi } from '../../api/adminProApi'
import { billingApi } from '../../api/billingApi'
import { CustomerModal } from '../../components/customer/CustomerModal'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'
import { useMarketplace } from '../../hooks/useMarketplace'
import { resolveDropImage } from '../../utils/customerPortalHelpers'
import { formatMoney } from '../../utils/helpers'

export function CustomerCartPage() {
  const { user } = useAuth()
  const { showToast } = useMarketplace()
  const {
    cartItems,
    cartSubtotal,
    cartTax,
    cartShipping,
    cartGrandTotal,
    brandBreakdown,
    cartCount,
    updateCartQty,
    removeCartItem,
    checkout,
  } = useCart()
  const navigate = useNavigate()

  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [addressOpen, setAddressOpen] = useState(false)
  const [isPlusActive, setIsPlusActive] = useState(false)
  const [fullName, setFullName] = useState(user?.name || '')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [stateName, setStateName] = useState('')
  const [pincode, setPincode] = useState('')
  const [note, setNote] = useState('')
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [couponMsg, setCouponMsg] = useState('')
  const [checkingCoupon, setCheckingCoupon] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [savingAddr, setSavingAddr] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    if (user) {
      billingApi
        .get('customer')
        .then((res) => {
          if (!active) return
          const prof = res?.profile
          if (prof?.planId === 'plus' && prof?.subscriptionStatus === 'active') {
            setIsPlusActive(true)
          }
          if (prof?.billingDetails) {
            setAddress((v) => v || prof.billingDetails.address || '')
            setCity((v) => v || prof.billingDetails.city || '')
            setStateName((v) => v || prof.billingDetails.state || '')
            setPincode((v) => v || prof.billingDetails.pincode || '')
          }
        })
        .catch(() => {})
    }
    return () => {
      active = false
    }
  }, [user])

  const hasPhysical = cartItems.some((item) => item.itemKind !== 'service')
  const distinctBrands = new Set(cartItems.map((i) => i.brandName)).size
  const couponDiscount = appliedCoupon ? Math.min(appliedCoupon.discount, cartSubtotal) : 0
  const grandTotal = Math.max(0, (cartGrandTotal || cartSubtotal + cartShipping) - couponDiscount)

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase()
    if (!code) return
    setCheckingCoupon(true)
    setCouponMsg('')
    try {
      const res = await validateCouponApi(code, cartSubtotal)
      setAppliedCoupon(res.coupon)
      setCouponMsg(`Applied ${res.coupon.code} — saving ${formatMoney(res.coupon.discount)}!`)
      showToast(`Coupon ${res.coupon.code} applied!`, 'success')
    } catch (err) {
      setAppliedCoupon(null)
      setCouponMsg(err.response?.data?.error || 'Invalid coupon code.')
    } finally {
      setCheckingCoupon(false)
    }
  }

  const savedAddressText = [address, city, stateName, pincode].filter(Boolean).join(', ')

  const handleSaveAddress = async (e) => {
    e.preventDefault()
    setSavingAddr(true)
    try {
      await billingApi.updateDetails({
        portal: 'customer',
        legalName: fullName.trim() || user?.name || '',
        email: user?.email || '',
        address: address.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim(),
      })
      setAddressOpen(false)
      showToast('Delivery address saved.', 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not save address.', 'error')
    } finally {
      setSavingAddr(false)
    }
  }

  const handleCheckout = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await checkout({
        fullName: fullName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        pincode: pincode.trim(),
        note: note.trim(),
        couponCode: appliedCoupon?.code || '',
      })
      setAppliedCoupon(null)
      setCouponInput('')
      setCheckoutOpen(false)
      navigate('/customer/orders')
    } catch (err) {
      setError(err.response?.data?.error || 'Could not place order. Please check your details.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="anim-in">
      <div className="cp-page-head">
        <div>
          <h1>My cart</h1>
          <p>Review your products and brand-offered services before checkout.</p>
        </div>
        <Link to="/customer/discover" className="cp-btn">
          <ArrowLeft size={16} aria-hidden="true" />
          Continue shopping
        </Link>
      </div>

      {cartItems.length === 0 ? (
        <div className="cp-panel">
          <div className="cp-empty">
            <img src="/customer/cart.webp" alt="" />
            <h3>Your cart is empty</h3>
            <p>Choose a drop or a brand service to add it to your cart.</p>
            <div className="cp-btns" style={{ marginTop: 6 }}>
              <Link to="/customer/discover" className="cp-btn primary">
                Discover drops <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/registry" className="cp-btn">
                Browse Brands
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="cp-cols">
          {/* Left Column: Cart items */}
          <div className="cp-stack">
            <section className="cp-panel">
              <div className="cp-panel-title">
                <h2>Cart items ({cartCount})</h2>
                {distinctBrands > 1 && (
                  <span className="cp-chip blue">Splits into {distinctBrands} brand orders</span>
                )}
              </div>

              <div>
                {cartItems.map((item) => {
                  const imgSrc = resolveDropImage(item)
                  return (
                    <div key={item.id} className="cp-cart-line">
                      <span className="cp-cart-pic">
                        {imgSrc ? (
                          <img src={imgSrc} alt={item.title} referrerPolicy="no-referrer" />
                        ) : (
                          <ShoppingCart size={22} aria-hidden="true" />
                        )}
                      </span>

                      <div className="cp-cart-info">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span className="cp-product-name" style={{ cursor: 'default' }}>
                            {item.title}
                          </span>
                          <span className={`cp-chip ${item.itemKind === 'service' ? 'gold' : 'gray'}`}>
                            {item.itemKind === 'service' ? 'Brand Service' : 'Product'}
                          </span>
                        </div>
                        <p>
                          by {item.brandName} · {formatMoney(item.unitPrice)} each
                        </p>
                        <div className="cp-btns">
                          <div className="cp-qty">
                            <button
                              type="button"
                              className="cp-icon-btn"
                              aria-label="Decrease quantity"
                              disabled={item.quantity <= 1}
                              onClick={() => updateCartQty(item.id, item.quantity - 1)}
                            >
                              <Minus size={14} />
                            </button>
                            <b>{item.quantity}</b>
                            <button
                              type="button"
                              className="cp-icon-btn"
                              aria-label="Increase quantity"
                              disabled={item.quantity >= 20}
                              onClick={() => updateCartQty(item.id, item.quantity + 1)}
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                          <button
                            type="button"
                            className="cp-icon-btn"
                            aria-label={`Remove ${item.title}`}
                            onClick={() => removeCartItem(item.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <strong>{formatMoney(item.lineTotal)}</strong>
                    </div>
                  )
                })}
              </div>
            </section>

            {hasPhysical && (
              <section className="cp-panel">
                <div className="cp-panel-title" style={{ marginBottom: 8 }}>
                  <h2>Delivery address</h2>
                  <button
                    type="button"
                    className="cp-text-btn"
                    onClick={() => setAddressOpen(true)}
                  >
                    <Pencil size={14} aria-hidden="true" />
                    Edit
                  </button>
                </div>
                <div className="cp-line-row" style={{ paddingTop: 2, paddingBottom: 0 }}>
                  <span className="cp-glyph">
                    <MapPin size={19} aria-hidden="true" />
                  </span>
                  <span className="cp-rowtext">
                    <strong>{fullName || user?.name || 'Customer'}</strong>
                    <small>{savedAddressText || 'Add your street address, city and PIN code before checkout.'}</small>
                  </span>
                </div>
              </section>
            )}

            {brandBreakdown.length > 0 && (
              <section className="cp-panel">
                <div className="cp-panel-title" style={{ marginBottom: 12 }}>
                  <h2>Direct-to-brand breakdown</h2>
                  <span className="cp-chip">0% commission</span>
                </div>
                <div style={{ display: 'grid', gap: 10 }}>
                  {brandBreakdown.map((b) => (
                    <div key={b.brandName} className="cp-brand-breakdown">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <strong style={{ color: 'var(--cp-ink)', fontSize: 13.5 }}>{b.brandName}</strong>
                        <span className="cp-chip">0% fee</span>
                      </div>
                      <span style={{ color: 'var(--cp-muted)' }}>
                        Shipping: {b.shippingProvider} ({b.dispatchSla})
                      </span>
                      <span style={{ color: 'var(--cp-muted)' }}>
                        Tax: {b.taxRate > 0 ? `${b.taxRate}% GST (${b.taxInclusive ? 'incl.' : 'excl.'})` : 'Non-GST / 0%'}
                        {b.payment?.enabled ? ` · Pay via ${b.payment.provider}` : ''}
                      </span>
                      {b.trustBadges?.length > 0 && (
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 3 }}>
                          {b.trustBadges.map((tb) => (
                            <span key={tb.label} className="cp-chip gray">
                              {tb.label}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Order Summary + EarlyStage Plus */}
          <div className="cp-stack">
            <section className="cp-panel">
              <div className="cp-panel-title" style={{ marginBottom: 10 }}>
                <h2>Order summary</h2>
              </div>

              <div className="cp-split">
                <span>Subtotal</span>
                <strong>{formatMoney(cartSubtotal)}</strong>
              </div>
              {cartTax > 0 && (
                <div className="cp-split">
                  <span>GST (per brand rule)</span>
                  <strong>{formatMoney(cartTax)}</strong>
                </div>
              )}
              <div className="cp-split">
                <span>Shipping</span>
                <strong>{cartShipping > 0 ? formatMoney(cartShipping) : hasPhysical ? 'Free' : 'Digital delivery'}</strong>
              </div>
              <div className="cp-split">
                <span style={{ color: 'var(--cp-green)', fontWeight: 650 }}>EarlyStage Fee</span>
                <strong style={{ color: 'var(--cp-green)' }}>₹0 (0%)</strong>
              </div>

              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px dashed var(--cp-line)' }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    type="text"
                    placeholder="Coupon code (e.g. WELCOME10)"
                    value={couponInput}
                    disabled={Boolean(appliedCoupon)}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    aria-label="Coupon code"
                    style={{ flex: 1, minWidth: 0, padding: '8px 11px', fontSize: 13 }}
                  />
                  {appliedCoupon ? (
                    <button
                      type="button"
                      className="cp-btn sm"
                      onClick={() => {
                        setAppliedCoupon(null)
                        setCouponInput('')
                        setCouponMsg('')
                      }}
                    >
                      <X size={13} /> Clear
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="cp-btn sm"
                      disabled={checkingCoupon || !couponInput.trim()}
                      onClick={handleApplyCoupon}
                    >
                      <Tag size={13} /> {checkingCoupon ? '…' : 'Apply'}
                    </button>
                  )}
                </div>
                {couponMsg && (
                  <small style={{ display: 'block', marginTop: 5, color: appliedCoupon ? 'var(--cp-green)' : '#b42318', fontWeight: 620 }}>
                    {couponMsg}
                  </small>
                )}
              </div>

              {couponDiscount > 0 && (
                <div className="cp-split">
                  <span style={{ color: 'var(--cp-green)', fontWeight: 650 }}>Coupon ({appliedCoupon.code})</span>
                  <strong style={{ color: 'var(--cp-green)' }}>−{formatMoney(couponDiscount)}</strong>
                </div>
              )}

              <hr className="cp-hr" />

              <div className="cp-split">
                <strong>Total</strong>
                <strong>{formatMoney(grandTotal)}</strong>
              </div>

              <button
                type="button"
                className="cp-btn primary full"
                onClick={() => {
                  setError('')
                  setCheckoutOpen(true)
                }}
              >
                Checkout {formatMoney(grandTotal)} <ArrowRight size={17} aria-hidden="true" />
              </button>
              <p className="cp-fine">Direct brand order · Saved to MongoDB · 0% platform fee</p>
            </section>

            {!isPlusActive && (
              <section className="cp-panel cp-cream">
                <div className="cp-panel-title">
                  <h2 style={{ fontSize: 18 }}>
                    <Crown size={19} aria-hidden="true" />
                    EarlyStage Plus
                  </h2>
                </div>
                <p>Free shipping and early access to new drops.</p>
                <Link to="/customer/billing" className="cp-text-btn">
                  Explore membership <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </section>
            )}
          </div>
        </div>
      )}

      {checkoutOpen && (
        <CustomerModal title="Review checkout" onClose={() => setCheckoutOpen(false)}>
          <form onSubmit={handleCheckout}>
            <div className="cp-notice">
              <Info size={17} aria-hidden="true" />
              <span>Direct brand checkout — orders save directly to MongoDB and appear inside each Brand’s Orders inbox. Pay the brand directly; EarlyStage charges 0% fee and collects no card payment here.</span>
            </div>

            <div className="cp-fields">
              <label className="cp-field">
                Full name
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                />
              </label>
              <label className="cp-field">
                Phone number
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                />
              </label>
              {hasPhysical && (
                <>
                  <label className="cp-field long">
                    Delivery address
                    <input
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House, street, area"
                    />
                  </label>
                  <label className="cp-field">
                    City
                    <input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Jaipur"
                    />
                  </label>
                  <label className="cp-field">
                    PIN code
                    <input
                      inputMode="numeric"
                      pattern="[1-9][0-9]{5}"
                      title="Enter a 6-digit Indian PIN code"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="302001"
                    />
                  </label>
                </>
              )}
              {!hasPhysical && (
                <label className="cp-field long">
                  City
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Mumbai"
                  />
                </label>
              )}
              <label className="cp-field long">
                Note for brand (optional)
                <input
                  maxLength={300}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Variant, timing, or service brief"
                />
              </label>
            </div>

            <div className="cp-split">
              <span>Items</span>
              <strong>{cartCount}</strong>
            </div>
            <div className="cp-split">
              <span>Shipping</span>
              <strong>{cartShipping > 0 ? formatMoney(cartShipping) : 'Free'}</strong>
            </div>
            <div className="cp-split">
              <span>Total</span>
              <strong>{formatMoney(grandTotal)}</strong>
            </div>

            {error && (
              <div className="cp-notice warn">
                <Info size={16} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="cp-btns cp-form-actions">
              <button type="button" className="cp-btn" onClick={() => setCheckoutOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="cp-btn primary" disabled={submitting}>
                {submitting ? 'Placing order…' : 'Place order'}
              </button>
            </div>
          </form>
        </CustomerModal>
      )}

      {addressOpen && (
        <CustomerModal title="Delivery address" onClose={() => setAddressOpen(false)}>
          <form onSubmit={handleSaveAddress}>
            <div className="cp-notice">
              <Info size={16} aria-hidden="true" />
              <span>This address is saved to your EarlyStage billing profile in MongoDB.</span>
            </div>
            <div className="cp-fields">
              <label className="cp-field long">
                Street address
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House, street, area"
                />
              </label>
              <label className="cp-field">
                City
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Jaipur"
                />
              </label>
              <label className="cp-field">
                State
                <input
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Rajasthan"
                />
              </label>
              <label className="cp-field long">
                PIN code
                <input
                  inputMode="numeric"
                  pattern="[1-9][0-9]{5}"
                  title="Enter a 6-digit Indian PIN code"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="302001"
                />
              </label>
            </div>
            <div className="cp-btns cp-form-actions">
              <button type="button" className="cp-btn" onClick={() => setAddressOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="cp-btn primary" disabled={savingAddr}>
                {savingAddr ? 'Saving…' : 'Save address'}
              </button>
            </div>
          </form>
        </CustomerModal>
      )}
    </div>
  )
}
