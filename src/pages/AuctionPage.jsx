import { ArrowRight, Clock3, Coins, Crown, ShieldCheck, TrendingUp, Undo2, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useMarketplace } from '../hooks/useMarketplace'
import { AUCTION_SLOTS, MAX_BID_AMOUNT } from '../utils/constants'
import { formatClockParts, resolveDropImage } from '../utils/customerPortalHelpers'
import { formatMoney } from '../utils/helpers'

function BidEntryRow({ app, currentEntry, currentRank, isOpen, tokenBalance, onBid }) {
  const minBid = (currentEntry?.amount || 0) + 1
  const [amount, setAmount] = useState(String(Math.max(minBid, 100)))
  const [open, setOpen] = useState(false)

  const numericBid = Number(amount) || 0
  const prevLocked = currentEntry && !currentEntry.tokenSettled ? Number(currentEntry.tokensLocked || 0) : 0
  const tokensNeeded = Math.max(0, numericBid - prevLocked)
  const shortfall = Math.max(0, tokensNeeded - tokenBalance)
  const imgSrc = resolveDropImage(app)

  return (
    <div style={{ borderTop: '1px solid var(--bp-line)', paddingTop: 12, marginTop: 12 }}>
      <div className="bp-line-row" style={{ padding: 0 }}>
        <span className="bp-thumb" style={{ width: 52, height: 48 }}>
          {imgSrc ? <img src={imgSrc} alt="" referrerPolicy="no-referrer" /> : (app.brand || 'B').charAt(0)}
        </span>
        <span className="bp-rowtext">
          <strong>{app.brand}</strong>
          <small>
            {currentEntry
              ? `${currentEntry.amount.toLocaleString('en-IN')} TKN · ${currentRank <= 20 ? `Rank #${currentRank}` : 'Outside top 20'}`
              : app.title}
          </small>
        </span>
        <button
          type="button"
          disabled={!isOpen}
          className="bp-btn primary sm"
          onClick={() => setOpen((v) => !v)}
        >
          {currentEntry ? 'Raise bid' : 'Place bid'}
        </button>
      </div>

      {open && isOpen && (
        <form
          style={{ marginTop: 12, padding: 12, borderRadius: 12, background: '#f8f9fc', border: '1px solid var(--bp-line)' }}
          onSubmit={(e) => {
            e.preventDefault()
            onBid(app.id, amount)
            setOpen(false)
          }}
        >
          <div className="bp-btns" style={{ marginBottom: 8, gap: 6 }}>
            {[100, 500, 1000].map((d) => (
              <button
                key={d}
                type="button"
                className="bp-btn sm"
                onClick={() => setAmount(String(Math.min(MAX_BID_AMOUNT, (Number(amount) || 0) + d)))}
              >
                +{d.toLocaleString('en-IN')} TKN
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="number"
              min={minBid}
              max={MAX_BID_AMOUNT}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              style={{ flex: 1, minWidth: 140 }}
            />
            <button type="submit" className="bp-btn primary sm" disabled={shortfall > 0}>
              {currentEntry ? `Lock +${tokensNeeded.toLocaleString('en-IN')} TKN` : `Lock ${tokensNeeded.toLocaleString('en-IN')} TKN`}
            </button>
          </div>
          {shortfall > 0 && (
            <p style={{ fontSize: 12.5, color: '#b02e26', marginTop: 8 }}>
              Need {shortfall.toLocaleString('en-IN')} more tokens.{' '}
              <Link to="/brand/wallet" className="bp-text-btn" style={{ fontSize: 12.5 }}>
                Top up wallet
              </Link>
            </p>
          )}
        </form>
      )}
    </div>
  )
}

export function AuctionPage() {
  const { user } = useAuth()
  const { applications, now, windowInfo, currentStandings, placeBid } = useMarketplace()
  const [estimate, setEstimate] = useState(100)

  const clock = formatClockParts(now)
  const ownedIds = new Set(applications.map((a) => String(a.id)))
  const eligible = applications.filter((p) => p.status === 'Eligible' && !p.expires)
  const topBid = currentStandings[0]?.amount || 0
  const cutoffBid = currentStandings[AUCTION_SLOTS - 1]?.amount || 0

  const numericEstimate = Number(estimate)
  const validEstimate =
    Number.isInteger(numericEstimate) && numericEstimate > 0 && numericEstimate <= MAX_BID_AMOUNT
  const projectedRank = validEstimate
    ? 1 + currentStandings.filter((b) => b.amount >= numericEstimate).length
    : null
  const gapToTop20 =
    validEstimate && projectedRank > AUCTION_SLOTS ? cutoffBid + 1 - numericEstimate : 0

  return (
    <div className="anim-in">
      <div className="bp-page-head">
        <div>
          <h1>Daily auction</h1>
          <p>20 distinct brands win 60-day spots every day. Earlier bids win ties.</p>
        </div>
        <Link to="/brand/wallet" className="bp-btn">
          <Wallet size={16} aria-hidden="true" />
          Token wallet
        </Link>
      </div>

      {/* Wide Dark-Navy Pulse Banner */}
      <section className="bp-pulse bp-wide-pulse" style={{ marginBottom: 20 }}>
        <div className="bp-pulse-top">
          <h2>
            <Crown size={20} aria-hidden="true" />
            Daily auction
          </h2>
          <span className={`bp-round-label ${windowInfo.open ? 'green' : ''}`}>
            {windowInfo.open ? 'Open' : 'Closed'}
          </span>
        </div>

        <div className="bp-pulse-center">
          <div>
            <div className="bp-clock-line">{clock.text}</div>
            <strong className="bp-clock">{clock.time}</strong>
          </div>
          <img src="/brand/gavel.webp" alt="" />
        </div>

        <div className="bp-pulse-details">
          <div>
            <span>Daily spots</span>
            <strong>{AUCTION_SLOTS}</strong>
          </div>
          <div>
            <span>Total bids</span>
            <strong>{currentStandings.length}</strong>
          </div>
          <div>
            <span>Top bid</span>
            <strong>{formatMoney(topBid)}</strong>
          </div>
          <div>
            <span>20th cutoff</span>
            <strong>{formatMoney(cutoffBid)}</strong>
          </div>
        </div>
      </section>

      <div className="bp-auction-grid">
        {/* Left: Eligible Products + Rank Calc + Rules */}
        <div className="bp-stack">
          <section className="bp-panel">
            <div className="bp-panel-title" style={{ marginBottom: 14 }}>
              <h2>Eligible products</h2>
            </div>

            <div className="bp-credit-strip">
              <img src="/brand/coin.webp" alt="" />
              <div>
                <strong>{Number(user?.tokenBalance || 0).toLocaleString('en-IN')} TKN available</strong>
                <p style={{ fontSize: 12.5 }}>
                  {Number(user?.lockedTokens || 0).toLocaleString('en-IN')} locked · ₹1 per token
                </p>
              </div>
              <Link to="/brand/wallet" className="bp-text-btn" style={{ fontSize: 13.5 }}>
                Top up <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="bp-notice">
              <Clock3 size={17} aria-hidden="true" />
              <span>
                {windowInfo.open
                  ? 'Auction window is open (9 AM – 4 PM IST). Winning bids settle at 4 PM IST.'
                  : 'Bidding runs daily from 9 AM to 4 PM IST. Top up your wallet so you’re ready!'}
              </span>
            </div>

            {eligible.length > 0 ? (
              eligible.map((app) => {
                const idx = currentStandings.findIndex((b) => b.id && String(b.id) === String(app.id))
                return (
                  <BidEntryRow
                    key={app.id}
                    app={app}
                    currentEntry={idx >= 0 ? currentStandings[idx] : null}
                    currentRank={idx >= 0 ? idx + 1 : null}
                    isOpen={windowInfo.open}
                    tokenBalance={Number(user?.tokenBalance || 0)}
                    onBid={placeBid}
                  />
                )
              })
            ) : (
              <div className="bp-empty" style={{ padding: '24px 8px' }}>
                <img src="/brand/shop.webp" alt="" style={{ width: 64, height: 60 }} />
                <h3>No eligible products</h3>
                <p>Submit a product and clear it in My Brands to unlock bidding.</p>
                <Link to="/brand/listings" className="bp-btn sm">
                  My brands
                </Link>
              </div>
            )}
          </section>

          <section className="bp-panel">
            <div className="bp-panel-title" style={{ marginBottom: 10 }}>
              <h2>
                <TrendingUp size={18} aria-hidden="true" />
                Live rank calculator
              </h2>
            </div>
            <label className="bp-field">
              Hypothetical bid amount (₹ / TKN)
              <input
                type="number"
                min={1}
                max={MAX_BID_AMOUNT}
                value={estimate}
                onChange={(e) => setEstimate(e.target.value)}
              />
            </label>
            {validEstimate && (
              <div className={`bp-notice ${projectedRank <= AUCTION_SLOTS ? '' : 'warn'}`}>
                <ShieldCheck size={16} aria-hidden="true" />
                <span>
                  Estimated rank: <strong>#{projectedRank}</strong> ·{' '}
                  {projectedRank <= AUCTION_SLOTS
                    ? 'Inside Top 20 winning zone!'
                    : `Needs ${formatMoney(gapToTop20)} more to enter Top 20.`}
                </span>
              </div>
            )}
          </section>

          <section className="bp-panel">
            <div className="bp-panel-title" style={{ marginBottom: 8 }}>
              <h2>How bidding works</h2>
            </div>
            {[
              [Coins, 'Top up at ₹1 per token', 'Raising a bid only locks the extra difference.'],
              [Crown, 'Win a 60-day slot', 'Top 20 distinct brands spend their locked tokens at settlement.'],
              [Undo2, 'Automatic release', 'All other bids return to available balance automatically.'],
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

        {/* Right: Top 20 Leaderboard */}
        <section className="bp-panel">
          <div className="bp-panel-title">
            <h2>Leaderboard</h2>
            <span className="bp-chip blue">Top {AUCTION_SLOTS}</span>
          </div>

          <div className="bp-leader-list" role="region" aria-label="Top 20 bids">
            {currentStandings.length > 0 ? (
              currentStandings.slice(0, AUCTION_SLOTS).map((b, idx) => {
                const isMine = b.id && ownedIds.has(String(b.id))
                return (
                  <div key={`${b.id || b.brand}-${idx}`} className={`bp-board-row ${isMine ? 'ours' : ''}`}>
                    <span className="bp-position">
                      {idx === 0 ? <img src="/brand/crown.webp" alt="#1" /> : `#${idx + 1}`}
                    </span>
                    <strong>
                      {b.brand}
                      {isMine ? ' · You' : ''}
                    </strong>
                    <b>{formatMoney(b.amount)}</b>
                  </div>
                )
              })
            ) : (
              <div className="bp-empty" style={{ padding: '32px 12px' }}>
                <img src="/brand/gavel.webp" alt="" style={{ width: 64, height: 60 }} />
                <h3>No bids yet today</h3>
                <p>Real brand bids appear here live once the auction opens (9 AM – 4 PM IST).</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
