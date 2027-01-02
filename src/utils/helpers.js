import {
  ARCHIVE_PRODUCTS,
  AUCTION_SLOTS,
  BASE_PRODUCTS,
  CATEGORY_CODES,
  DAY_MS,
  HOUR_MS,
  IST_OFFSET_MS,
  SEED_BIDS,
  SEED_DAYS,
  SEED_PRICES,
} from './constants'

export function formatMoney(amount) {
  return '₹' + Number(amount || 0).toLocaleString('en-IN')
}

export function normalizeBrand(name) {
  return String(name ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
}

export function safeURL(value) {
  if (!value) return ''
  try {
    const u = new URL(String(value).trim())
    return u.protocol === 'https:' && !u.username && !u.password ? u.href : ''
  } catch {
    return ''
  }
}

export function getWindowAt(now = Date.now(), rules = null) {
  const startHour = Number.isInteger(Number(rules?.startHour)) ? Math.max(0, Math.min(22, Number(rules.startHour))) : 9
  const endHour = Number.isInteger(Number(rules?.endHour))
    ? Math.max(startHour + 1, Math.min(23, Number(rules.endHour)))
    : 16
  const paused = Boolean(rules?.paused)
  const slots = Number.isInteger(Number(rules?.slots)) ? Math.max(1, Math.min(50, Number(rules.slots))) : AUCTION_SLOTS
  const day = Math.floor((now + IST_OFFSET_MS) / DAY_MS) * DAY_MS - IST_OFFSET_MS
  const start = day + startHour * HOUR_MS
  const close = day + endHour * HOUR_MS
  const open = !paused && now >= start && now < close
  const next = now < start ? start : open ? close : start + DAY_MS
  return { day, start, close, open, paused, startHour, endHour, slots, next }
}

export function formatClockCountdown(now = Date.now(), rules = null) {
  const w = getWindowAt(now, rules)
  const seconds = Math.max(0, Math.ceil((w.next - now) / 1000))
  const parts = [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ].map((v) => String(v).padStart(2, '0'))
  return {
    open: w.open,
    label: w.paused ? 'Paused' : w.open ? 'Closes in' : 'Opens in',
    digits: parts.join(':'),
    full: w.paused ? 'Auction paused' : `${w.open ? 'Closes in' : 'Opens in'} ${parts.join(':')}`,
  }
}

export function formatCrownTime(now = Date.now()) {
  const { close } = getWindowAt(now)
  const target = now >= close ? close + DAY_MS : close
  const seconds = Math.max(0, Math.ceil((target - now) / 1000))
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((n, i) => String(n).padStart(2, '0') + ['h', 'm', 's'][i])
    .join(' : ')
}

export function getDaysLeft(expires, now = Date.now()) {
  if (!expires) return 0
  return Math.max(0, Math.ceil((expires - now) / DAY_MS))
}

export function formatTimeLeft(days) {
  if (days <= 0) return 'Archived'
  if (days === 60) return 'New today'
  return `${days} ${days === 1 ? 'day' : 'days'} left`
}

export function formatBatchDate(batch) {
  if (typeof batch !== 'number') return ''
  return new Date(batch + IST_OFFSET_MS).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}

export function formatExpiryDate(expires) {
  if (!expires) return ''
  return new Date(expires).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function byBidDescending(entries) {
  // Stable sort preserves earlier submission order for ties
  return [...entries]
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => b.item.amount - a.item.amount || a.idx - b.idx)
    .map((x) => x.item)
}

export function buildStandings(day, userBids = []) {
  const mine = userBids.filter((b) => b.day === day)
  return byBidDescending(mine)
}

export const SAMPLE_BOARD = byBidDescending(
  BASE_PRODUCTS.map((p, i) => ({
    id: p.id,
    amount: SEED_BIDS[i],
  }))
)

export function settleExpiredBids(data, now = Date.now()) {
  let changed = false
  const nextBids = data.bids.map((b) => {
    const close = b.day + 16 * HOUR_MS
    if (b.result || now < close) return b
    changed = true
    const board = buildStandings(b.day, data.bids)
    const idx = board.findIndex((entry) => entry.id === b.id && entry.amount === b.amount)
    const result = idx >= 0 && idx < AUCTION_SLOTS ? 'Won' : 'Outside top 20'
    return { ...b, result }
  })

  if (!changed) return { data, changed: false }

  const nextApps = data.applications.map((app) => {
    const won = nextBids.find((b) => b.id === app.id && b.result === 'Won')
    if (won && !app.expires) {
      return { ...app, expires: won.day + 16 * HOUR_MS + 60 * DAY_MS }
    }
    return app
  })

  return {
    data: { ...data, bids: nextBids, applications: nextApps },
    changed: true,
  }
}

export function buildCatalogue(data, now = Date.now()) {
  const seeded = BASE_PRODUCTS.map((p, i) => {
    const expires = data.started + SEED_DAYS[i] * DAY_MS
    const days = getDaysLeft(expires, now)
    return {
      ...p,
      price: SEED_PRICES[i],
      code: CATEGORY_CODES[p.category] || 'other',
      expires,
      days,
      archive: days <= 0,
      demo: true,
    }
  })

  const customLive = (data.applications || [])
    .filter((app) => app.expires)
    .map((app) => {
      const days = getDaysLeft(app.expires, now)
      return {
        ...app,
        price: Number(app.price) || 0,
        code: CATEGORY_CODES[app.category] || 'other',
        days,
        archive: days <= 0,
        demo: false,
      }
    })

  return [...seeded, ...customLive, ...ARCHIVE_PRODUCTS]
}

export function rankActiveDrops(catalogue, bids = []) {
  const active = catalogue.filter((p) => !p.archive)
  const wins = new Map(
    bids.filter((b) => b.result === 'Won').map((b) => [b.id, b])
  )
  const boards = new Map()

  return active.map((p) => {
    const win = wins.get(p.id)
    if (win && !boards.has(win.day)) {
      boards.set(win.day, buildStandings(win.day, bids))
    }
    const board = win ? boards.get(win.day) : SAMPLE_BOARD
    const idx = board.findIndex((b) => b.id === p.id)
    if (idx >= 0) {
      return {
        ...p,
        rank: idx + 1,
        bid: board[idx].amount,
        batch: win ? win.day : 'sample',
      }
    }
    return { ...p, rank: null, bid: 0, batch: null }
  })
}

export function filterAndSortDrops(drops, { query = '', category = 'All categories', sort = 'Newest' }) {
  const term = query.trim().toLowerCase()
  const rows = drops.filter((p) => {
    const catMatch = category === 'All categories' || p.category === category
    if (!catMatch) return false
    if (!term) return true
    return [p.title, p.brand, p.city, p.category, p.stage]
      .filter(Boolean)
      .some((x) => x.toLowerCase().includes(term))
  })

  if (sort === 'Ending soon') {
    return [...rows].sort((a, b) => a.expires - b.expires)
  }
  if (sort === 'Price: low to high') {
    return [...rows].sort((a, b) => (a.price || 0) - (b.price || 0))
  }
  if (sort === 'Highest bid') {
    return [...rows].sort((a, b) => (b.bid || 0) - (a.bid || 0) || (a.rank || 999) - (b.rank || 999))
  }
  // Newest: latest batch first, keeping original daily rank inside batch
  return [...rows].sort((a, b) => b.expires - a.expires || (a.rank || 999) - (b.rank || 999))
}

export function getHostName(url) {
  const safe = safeURL(url)
  if (!safe) return ''
  try {
    return new URL(safe).hostname
  } catch {
    return ''
  }
}
