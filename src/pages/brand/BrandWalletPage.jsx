import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Coins,
  Crown,
  Plus,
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

export function BrandWalletPage() {
  const { user, setSessionUser } = useAuth()
  const { showToast } = useMarketplace()

  const [wallet, setWallet] = useState({
    tokenBalance: Number(user?.tokenBalance || 0),
    lockedTokens: Number(user?.lockedTokens || 0),
    totalTokens: Number(user?.tokenBalance || 0) + Number(user?.lockedTokens || 0),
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

  const handleBuy = async (e) => {
    e.preventDefault()
    const amount = Number(customAmount)
    setError('')
    if (!Number.isInteger(amount) || amount < 100 || amount > 1_000_000) {
      setError('Enter a whole rupee amount between ₹100 and ₹10,00,000.')
      return
    }
    setBuying(true)
    try {
      const res = await walletApi.buyTokens(amount)
      setWallet(res)
      if (res.user) setSessionUser(res.user)
      showToast(`${amount.toLocaleString('en-IN')} tokens added to your wallet!`, 'success')
    } catch (err) {
      setError(err.response?.data?.error || 'Could not complete token purchase.')
    } finally {
      setBuying(false)
    }
  }

  return (
    <div className="anim-in">
      <div className="bp-page-head">
        <div>
          <h1>Token wallet</h1>
          <p>Use tokens to bid for daily showcase spots. ₹1 buys 1 token.</p>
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
              <span className="bp-chip">₹1 = 1 Token</span>
            </div>

            <form onSubmit={handleBuy}>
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

              <div className="bp-notice">
                <ShieldCheck size={17} aria-hidden="true" />
                <span>Live payment gateway integration is required for real-money top-ups; no card is charged yet.</span>
              </div>

              <button type="submit" className="bp-btn primary full" disabled={buying}>
                <Plus size={17} aria-hidden="true" />
                {buying
                  ? 'Adding tokens…'
                  : `Buy ${(Number(customAmount) || 0).toLocaleString('en-IN')} tokens · ${formatMoney(Number(customAmount) || 0)}`}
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
