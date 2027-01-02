import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Coins,
  Crown,
  Lock,
  RefreshCw,
  ShieldCheck,
  Undo2,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { walletApi } from '../../api/walletApi'
import { useAuth } from '../../hooks/useAuth'
import { useMarketplace } from '../../hooks/useMarketplace'
import { formatDateIN, formatTimeIST } from '../../utils/customerPortalHelpers'
import { formatMoney } from '../../utils/helpers'

const PACKS = [500, 1000, 2500, 5000, 10000]
const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js'

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true)
      return
    }
    const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT_URL}"]`)
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true })
      existing.addEventListener('error', () => resolve(false), { once: true })
      return
    }
    const script = document.createElement('script')
    script.src = RAZORPAY_SCRIPT_URL
    script.async = true
    script.onload = () => resolve(Boolean(window.Razorpay))
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export function BrandWalletPage() {
  const { user, setSessionUser } = useAuth()
  const { showToast } = useMarketplace()

  const [wallet, setWallet] = useState({
    tokenBalance: Number(user?.tokenBalance || 0),
    lockedTokens: Number(user?.lockedTokens || 0),
    totalTokens: Number(user?.tokenBalance || 0) + Number(user?.lockedTokens || 0),
    paymentGateway: { provider: 'razorpay', configured: false, mode: 'unconfigured', demoEnabled: false },
    transactions: [],
  })
  const [customAmount, setCustomAmount] = useState('1000')
  const [loading, setLoading] = useState(true)
  const [buying, setBuying] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    walletApi
      .getWallet()
      .then((data) => {
        if (!active) return
        setWallet(data)
        setLoading(false)
      })
      .catch(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const pg = wallet.paymentGateway || { configured: false, mode: 'unconfigured', demoEnabled: false }

  const refresh = async () => {
    try {
      const data = await walletApi.getWallet()
      setWallet(data)
      if (user) {
        setSessionUser({ ...user, tokenBalance: data.tokenBalance, lockedTokens: data.lockedTokens })
      }
      showToast('Wallet refreshed.', 'info')
    } catch {
      showToast('Could not refresh wallet.', 'error')
    }
  }

  const handlePayWithRazorpay = async (e) => {
    e.preventDefault()
    const amount = Number(customAmount)
    setError('')
    if (!Number.isInteger(amount) || amount < 100 || amount > 1_000_000) {
      setError('Enter a whole rupee amount between ₹100 and ₹10,00,000.')
      return
    }

    setBuying(true)
    try {
      // If Razorpay keys are configured, launch the real Razorpay Checkout modal
      if (pg.configured) {
        const sdkLoaded = await loadRazorpayScript()
        if (!sdkLoaded || !window.Razorpay) {
          setError('Could not load Razorpay Checkout. Check your connection or ad-blocker and try again.')
          setBuying(false)
          return
        }

        const order = await walletApi.createRazorpayOrder(amount)
        const rzp = new window.Razorpay({
          key: order.keyId,
          amount: order.amountPaise,
          currency: order.currency || 'INR',
          order_id: order.orderId,
          name: 'EarlyStage.in',
          description: `${order.tokens.toLocaleString('en-IN')} bidding tokens${order.mode === 'test' ? ' (Test Mode)' : ''}`,
          image: 'https://earlystage.in/logo.png',
          prefill: {
            name: user?.name || '',
            email: user?.email || '',
          },
          notes: {
            purpose: 'token_topup',
            receipt: order.receipt,
          },
          theme: {
            color: '#205bef',
          },
          modal: {
            ondismiss: () => {
              setBuying(false)
            },
          },
          handler: async (response) => {
            try {
              const verified = await walletApi.verifyRazorpayPayment({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              })
              setWallet(verified)
              if (verified.user) setSessionUser(verified.user)
              showToast(
                `${order.tokens.toLocaleString('en-IN')} tokens credited via Razorpay${order.mode === 'test' ? ' (Test Mode)' : ''}!`,
                'success'
              )
            } catch (verifyErr) {
              setError(
                verifyErr.response?.data?.error ||
                  'Payment could not be verified. Contact support with your payment ID if amount was debited.'
              )
            } finally {
              setBuying(false)
            }
          },
        })

        rzp.on('payment.failed', (resp) => {
          setError(resp?.error?.description || 'Payment failed in Razorpay Checkout.')
          setBuying(false)
        })

        rzp.open()
        return
      }

      // Local dev fallback only when ALLOW_DEMO_TOPUP=true or NODE_ENV !== 'production'
      if (pg.demoEnabled) {
        const res = await walletApi.buyTokens(amount)
        setWallet(res)
        if (res.user) setSessionUser(res.user)
        showToast(`${amount.toLocaleString('en-IN')} tokens added (dev mode)!`, 'success')
        setBuying(false)
        return
      }

      setError(
        'Razorpay test keys are not added on the backend yet. Add RAZORPAY_KEY_ID (rzp_test_...) and RAZORPAY_KEY_SECRET in your Hostinger backend env variables and restart the server.'
      )
    } catch (err) {
      setError(err.response?.data?.error || 'Could not start Razorpay checkout.')
    } finally {
      if (!pg.configured) setBuying(false)
    }
  }

  return (
    <div className="anim-in">
      <div className="bp-page-head">
        <div>
          <h1>Token wallet</h1>
          <p>Use tokens to bid for daily showcase spots. ₹1 buys 1 token via Razorpay.</p>
        </div>
        <div className="bp-btns">
          <button type="button" className="bp-btn" onClick={refresh}>
            <RefreshCw size={16} aria-hidden="true" />
            Refresh
          </button>
          <Link to="/brand/auction" className="bp-btn primary">
            <Crown size={16} aria-hidden="true" />
            Open auction
          </Link>
        </div>
      </div>

      <div className="bp-cols">
        {/* Left: Buy + Ledger */}
        <div className="bp-stack">
          <section className="bp-panel">
            <div className="bp-panel-title">
              <h2>
                <Coins size={20} aria-hidden="true" />
                Buy bidding tokens
              </h2>
              <span className="bp-chip">
                {pg.configured
                  ? pg.mode === 'test'
                    ? 'Razorpay · Test Mode'
                    : 'Razorpay · Live'
                  : '₹1 = 1 Token'}
              </span>
            </div>

            <form onSubmit={handlePayWithRazorpay}>
              <div className="bp-packs">
                {PACKS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    disabled={buying}
                    className={`bp-pack ${Number(customAmount) === amt ? 'selected' : ''}`}
                    onClick={() => setCustomAmount(String(amt))}
                  >
                    <img src="/brand/coin.webp" alt="" />
                    <strong>{amt.toLocaleString('en-IN')}</strong>
                    <small>{formatMoney(amt)}</small>
                  </button>
                ))}
              </div>

              <label className="bp-field">
                Custom amount (₹)
                <input
                  type="number"
                  min={100}
                  max={1_000_000}
                  step={1}
                  required
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                />
              </label>

              {error && (
                <div className="bp-notice warn">
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              {pg.configured ? (
                <div className="bp-notice">
                  <Lock size={16} aria-hidden="true" />
                  <span>
                    {pg.mode === 'test'
                      ? 'Razorpay Test Mode active — use Razorpay test UPI / card details. No real money is charged.'
                      : 'Secured by Razorpay Checkout with server-side HMAC signature verification. UPI, cards & netbanking supported.'}
                  </span>
                </div>
              ) : (
                <div className="bp-notice warn">
                  <ShieldCheck size={17} aria-hidden="true" />
                  <span>
                    Razorpay Checkout is ready! Add your <b>RAZORPAY_KEY_ID</b> (<code>rzp_test_...</code>) and{' '}
                    <b>RAZORPAY_KEY_SECRET</b> in Hostinger backend environment variables to activate Test Mode payments.
                  </span>
                </div>
              )}

              <button type="submit" className="bp-btn primary full" disabled={buying}>
                <Lock size={16} aria-hidden="true" />
                {buying
                  ? 'Opening Razorpay…'
                  : pg.configured
                    ? `Pay ${formatMoney(Number(customAmount) || 0)} with Razorpay${pg.mode === 'test' ? ' (Test)' : ''}`
                    : pg.demoEnabled
                      ? `Buy ${(Number(customAmount) || 0).toLocaleString('en-IN')} tokens (Dev Demo)`
                      : `Pay ${formatMoney(Number(customAmount) || 0)} via Razorpay`}
              </button>
            </form>
          </section>

          <section className="bp-panel">
            <div className="bp-panel-title">
              <h2>Transaction history</h2>
              <Link to="/brand/billing" className="bp-text-btn">
                Invoices <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            {loading ? (
              <p style={{ fontSize: 14 }}>Loading ledger…</p>
            ) : wallet.transactions.length === 0 ? (
              <p style={{ fontSize: 14 }}>Your token transactions will appear here.</p>
            ) : (
              <div>
                {wallet.transactions.map((tx) => {
                  const isCredit = tx.amount > 0
                  const Icon = isCredit ? ArrowDownLeft : tx.type === 'BID_CONSUMED' ? Crown : ArrowUpRight
                  return (
                    <div key={tx.id} className="bp-line-row">
                      <span className="bp-glyph">
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      <span className="bp-rowtext">
                        <strong>{tx.description}</strong>
                        <small>
                          {tx.txnCode} · {formatDateIN(tx.createdAt, true)} · {formatTimeIST(tx.createdAt)}
                        </small>
                      </span>
                      <b className={isCredit ? 'bp-credit' : ''} style={{ fontSize: 14, whiteSpace: 'nowrap' }}>
                        {isCredit ? `+${tx.amount.toLocaleString('en-IN')}` : tx.amount === 0 ? 'Expired' : tx.amount.toLocaleString('en-IN')} TKN
                      </b>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right: Balance + Rules */}
        <div className="bp-stack">
          <section className="bp-panel">
            <div className="bp-panel-title" style={{ marginBottom: 14 }}>
              <h2>Token wallet</h2>
            </div>
            <div className="bp-token-flex" style={{ marginBottom: 12 }}>
              <img src="/brand/wallet.webp" alt="" />
              <div>
                <span className="bp-balance-num">
                  {wallet.tokenBalance.toLocaleString('en-IN')} <small>TKN</small>
                </span>
                <p style={{ fontSize: 13 }}>{wallet.lockedTokens.toLocaleString('en-IN')} locked in bids</p>
              </div>
            </div>
            <div className="bp-split">
              <span>Total wallet value</span>
              <strong>{formatMoney(wallet.totalTokens)}</strong>
            </div>
            <div className="bp-split">
              <span>Exchange rate</span>
              <strong>₹1 = 1 token</strong>
            </div>
            <div className="bp-split">
              <span>Payment gateway</span>
              <strong>
                {pg.configured ? (pg.mode === 'test' ? 'Razorpay (Test)' : 'Razorpay (Live)') : 'Razorpay (Setup needed)'}
              </strong>
            </div>
          </section>

          <section className="bp-panel">
            <div className="bp-panel-title" style={{ marginBottom: 8 }}>
              <h2>How tokens work</h2>
            </div>
            {[
              [Coins, 'Top up at ₹1 per token', 'Raising a bid only locks the extra difference.'],
              [Crown, 'Win a 60-day slot', 'Top 20 distinct brands consume locked tokens at settlement.'],
              [Undo2, 'Automatic release', 'Bids outside Top 20 automatically return to your balance.'],
            ].map(([Icon, title, desc]) => (
              <div key={title} className="bp-line-row">
                <span className="bp-glyph">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="bp-rowtext">
                  <strong>{title}</strong>
                  <small>{desc}</small>
                </span>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  )
}
