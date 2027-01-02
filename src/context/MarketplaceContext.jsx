import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  checkBackendHealth,
  createInterestApi,
  createListingApi,
  deleteListingApi,
  fetchAllListingsApi,
  fetchAuctionApi,
  fetchInterestsApi,
  fetchSavedApi,
  placeBidApi,
  resetDemoApi,
  reviewListingApi,
  toggleSavedApi,
  updateInterestStatusApi,
} from '../api/earlystageApi'
import { useAuth } from '../hooks/useAuth'
import { useSiteConfig } from './siteConfigStore'
import { BASE_PRODUCTS, CATEGORY_CODES, MAX_BID_AMOUNT } from '../utils/constants'
import {
  buildCatalogue,
  buildStandings,
  getDaysLeft,
  getWindowAt,
  normalizeBrand,
  rankActiveDrops,
  safeURL,
  settleExpiredBids,
} from '../utils/helpers'
import { createFreshState, getClientId, loadState, saveState } from '../utils/storage'
import { MarketplaceContext } from './marketplaceStore'

function decorateApiListing(item, now) {
  const days = item.expires ? getDaysLeft(item.expires, now) : 0
  return {
    ...item,
    id: String(item.id),
    price: Number(item.price) || 0,
    code: CATEGORY_CODES[item.category] || 'other',
    days,
    bid: Number(item.bid ?? item.winningBid) || 0,
    batch: item.batch ?? (item.demo && item.status === 'Live' ? 'sample' : null),
    archive: item.status === 'Archived' || (item.status === 'Live' && days <= 0),
  }
}

function sameId(a, b) {
  return String(a) === String(b)
}

export function MarketplaceProvider({ children }) {
  const { user, setSessionUser } = useAuth()
  const { clockControl, auctionRules } = useSiteConfig()
  const clockOffsetMs =
    clockControl?.mode === 'offset' && Number.isFinite(Number(clockControl.offsetMs))
      ? Number(clockControl.offsetMs)
      : 0
  const clientIdRef = useRef(getClientId())
  const [data, setData] = useState(() => {
    const initial = loadState()
    const { data: settled, changed } = settleExpiredBids(initial)
    if (changed) saveState(settled)
    return settled
  })
  const [apiListings, setApiListings] = useState([])
  const [apiStandings, setApiStandings] = useState([])
  const [apiBids, setApiBids] = useState([])
  const [apiInterests, setApiInterests] = useState([])
  const [apiSavedIds, setApiSavedIds] = useState([])
  const [backendStatus, setBackendStatus] = useState('checking') // 'checking' | 'local' | 'connected'
  const [rawNow, setRawNow] = useState(() => Date.now())
  const now = rawNow + clockOffsetMs
  const [storageWarning, setStorageWarning] = useState(false)
  const [toasts, setToasts] = useState([])
  const [confirmState, setConfirmState] = useState(null)
  const toastIdRef = useRef(0)

  const isApiMode = backendStatus === 'connected'

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    (message, type = 'info') => {
      const id = ++toastIdRef.current
      setToasts((prev) => [...prev.slice(-3), { id, message, type }])
      window.setTimeout(() => {
        dismissToast(id)
      }, 3600)
    },
    [dismissToast]
  )

  const persistData = useCallback((updater) => {
    setData((prev) => {
      const rawNext = typeof updater === 'function' ? updater(prev) : updater
      const { data: next } = settleExpiredBids(rawNext)
      const ok = saveState(next)
      if (!ok) setStorageWarning(true)
      return next
    })
  }, [])

  const syncFromBackend = useCallback(async () => {
    try {
      const [listings, auction, savedIds] = await Promise.all([
        fetchAllListingsApi(),
        fetchAuctionApi(),
        fetchSavedApi(clientIdRef.current).catch(() => []),
      ])
      setApiListings(listings)
      setApiStandings(auction.standings || [])
      setApiBids(auction.bids || [])
      setApiSavedIds((savedIds || []).map(String))
      if (user) {
        try {
          const interests = await fetchInterestsApi()
          setApiInterests(interests)
        } catch {
          setApiInterests([])
        }
      } else {
        setApiInterests([])
      }
      setBackendStatus('connected')
    } catch {
      // Keep local fallback if API becomes unreachable
    }
  }, [user])

  // Probe MERN backend & re-sync whenever auth user changes
  useEffect(() => {
    let active = true
    checkBackendHealth()
      .then(async (res) => {
        if (!active || !res || res.status !== 'ok' || !res.dbConnected) {
          if (active) setBackendStatus('local')
          return
        }
        await syncFromBackend()
      })
      .catch(() => {
        if (active) setBackendStatus('local')
      })
    return () => {
      active = false
    }
  }, [syncFromBackend, user?.id, user?.role])

  // Live 1-second IST auction clock & automatic local settlement
  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = Date.now()
      setRawNow(current)
      if (!isApiMode) {
        setData((prev) => {
          const { data: settled, changed } = settleExpiredBids(prev, current + clockOffsetMs)
          if (changed) {
            saveState(settled)
            return settled
          }
          return prev
        })
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isApiMode, clockOffsetMs])

  const catalogue = useMemo(() => {
    if (isApiMode) {
      return apiListings
        .filter((l) => l.status === 'Live' || l.status === 'Archived')
        .map((l) => decorateApiListing(l, now))
    }
    return buildCatalogue(data, now)
  }, [isApiMode, apiListings, data, now])

  const activeDrops = useMemo(() => {
    if (isApiMode) return catalogue.filter((p) => !p.archive)
    return rankActiveDrops(catalogue, data.bids)
  }, [isApiMode, catalogue, data.bids])

  const archivedDrops = useMemo(
    () => catalogue.filter((p) => p.archive),
    [catalogue]
  )

  const applications = useMemo(() => {
    if (isApiMode) {
      const nonDemo = apiListings
        .filter((l) => !l.demo)
        .map((l) => decorateApiListing(l, now))
      if (user?.role === 'brand') {
        return nonDemo.filter((l) => l.isOwner === true || (l.ownerId && sameId(l.ownerId, user.id)))
      }
      return nonDemo
    }
    return data.applications
  }, [isApiMode, apiListings, data.applications, now, user])

  const savedIds = useMemo(
    () => (isApiMode ? (user ? apiSavedIds : []) : data.saved.map(String)),
    [isApiMode, user, apiSavedIds, data.saved]
  )

  const interests = useMemo(() => {
    if (isApiMode) {
      return apiInterests.map((i) => ({
        id: String(i.id),
        listingId: String(i.listingId),
        customerName: i.customerName || '',
        customerEmail: i.customerEmail || '',
        note: i.note || '',
        status: i.status || 'New',
        createdAt: i.createdAtMs || 0,
      }))
    }
    return data.interests.map((i) => ({
      id: String(i.id),
      listingId: String(i.id),
      customerName: '',
      customerEmail: '',
      note: i.note || '',
      status: data.leadStatus[i.id] || 'New',
      createdAt: i.createdAt || 0,
    }))
  }, [isApiMode, apiInterests, data.interests, data.leadStatus])

  const bids = useMemo(
    () => (isApiMode ? apiBids : data.bids),
    [isApiMode, apiBids, data.bids]
  )

  const windowInfo = useMemo(() => getWindowAt(now, auctionRules), [now, auctionRules])
  const currentStandings = useMemo(
    () => (isApiMode ? apiStandings : buildStandings(windowInfo.day, data.bids)),
    [isApiMode, apiStandings, windowInfo.day, data.bids]
  )

  const isSaved = useCallback(
    (id) => savedIds.includes(String(id)),
    [savedIds]
  )

  const findProduct = useCallback(
    (id) => {
      const target = String(id)
      return (
        catalogue.find((p) => sameId(p.id, target) || (p.legacyId && sameId(p.legacyId, target))) ||
        applications.find((p) => sameId(p.id, target)) ||
        null
      )
    },
    [catalogue, applications]
  )

  const toggleSave = useCallback(
    async (id) => {
      const target = findProduct(id)
      if (!target || target.archive) return false

      if (isApiMode) {
        if (!user) {
          showToast('Please log in as a Customer to save brands.', 'info')
          return false
        }
        if (user.role !== 'customer' && user.role !== 'admin') {
          showToast('Only Customer accounts can save favourite brands.', 'info')
          return false
        }
        try {
          const res = await toggleSavedApi(target.id, clientIdRef.current)
          setApiSavedIds((res.savedIds || []).map(String))
          showToast(
            res.saved
              ? `Saved ${target.brand} to your collection`
              : `Removed ${target.brand} from saved`,
            res.saved ? 'success' : 'info'
          )
          return true
        } catch (err) {
          showToast(err.response?.data?.error || 'Could not update saved item.', 'error')
          return false
        }
      }

      const alreadySaved = savedIds.includes(String(target.id))
      persistData((prev) => ({
        ...prev,
        saved: prev.saved.some((x) => sameId(x, target.id))
          ? prev.saved.filter((x) => !sameId(x, target.id))
          : [...prev.saved, target.id],
      }))
      showToast(
        alreadySaved
          ? `Removed ${target.brand} from saved`
          : `Saved ${target.brand} to your collection`,
        alreadySaved ? 'info' : 'success'
      )
      return true
    },
    [findProduct, isApiMode, persistData, savedIds, showToast, user]
  )

  const submitApplication = useCallback(
    async (payload) => {
      const brand = String(payload.brand || '').trim()
      const city = String(payload.city || '').trim()
      const title = String(payload.title || '').trim()
      const story = String(payload.story || '').trim()
      const price = Number(payload.price)
      const photo = String(payload.photo || '').trim()
      const website = String(payload.website || '').trim()
      const mode = payload.mode || 'List on EarlyStage'

      if (brand.length < 2) return { ok: false, field: 'brand', error: 'Brand name must be at least 2 characters.' }
      if (city.length < 2) return { ok: false, field: 'city', error: 'Enter a valid city.' }
      if (title.length < 2) return { ok: false, field: 'title', error: 'Product name must be at least 2 characters.' }
      if (!Number.isInteger(price) || price < 1 || price > MAX_BID_AMOUNT) {
        return { ok: false, field: 'price', error: 'Enter a whole rupee price between ₹1 and ₹9,99,99,999.' }
      }
      if (photo && !safeURL(photo)) return { ok: false, field: 'photo', error: 'Use a valid HTTPS image URL without credentials.' }
      if (mode === 'Embed product page' && !website) {
        return { ok: false, field: 'website', error: 'Embedded storefronts require an HTTPS product URL.' }
      }
      if (website && !safeURL(website)) return { ok: false, field: 'website', error: 'Use a valid HTTPS website URL without credentials.' }
      if (story.length < 10) return { ok: false, field: 'story', error: 'Write at least 10 characters describing your product.' }

      if (isApiMode) {
        try {
          const created = await createListingApi({
            ...payload, brand, city, title, price, mode, photo, website, story,
          })
          setApiListings((prev) => [created, ...prev])
          showToast(`${brand} submitted to MongoDB for review.`, 'success')
          return { ok: true, application: created }
        } catch (err) {
          return {
            ok: false,
            field: err.response?.data?.field || 'brand',
            error: err.response?.data?.error || 'Could not submit application.',
          }
        }
      }

      const norm = normalizeBrand(brand)
      const taken = [...data.applications, ...BASE_PRODUCTS].some(
        (p) => normalizeBrand(p.brand) === norm && p.status !== 'Declined'
      )
      if (taken) {
        return { ok: false, field: 'brand', error: 'That brand name is already listed or pending review.' }
      }

      const newApp = {
        id: Date.now(), brand, city, title, price,
        category: payload.category || 'Food & drink',
        mode, stage: 'First batch', photo, website, story,
        status: 'Pending', submittedAt: Date.now(),
      }
      persistData((prev) => ({
        ...prev,
        applications: [newApp, ...prev.applications],
      }))
      showToast(`${brand} submitted for moderation review.`, 'success')
      return { ok: true, application: newApp }
    },
    [data.applications, isApiMode, persistData, showToast]
  )

  const reviewApplication = useCallback(
    async (id, status, note = '') => {
      const target = applications.find((p) => sameId(p.id, id))
      if (!target || target.status !== 'Pending') return

      if (isApiMode) {
        try {
          const updated = await reviewListingApi(id, status, note)
          setApiListings((prev) => prev.map((l) => (sameId(l.id, id) ? updated : l)))
          showToast(
            status === 'Eligible'
              ? `${target.brand} cleared for the daily auction!`
              : `${target.brand} marked as declined.`,
            status === 'Eligible' ? 'success' : 'info'
          )
        } catch (err) {
          showToast(err.response?.data?.error || 'Moderation update failed.', 'error')
        }
        return
      }

      const numericId = Number(id)
      persistData((prev) => ({
        ...prev,
        applications: prev.applications.map((app) =>
          app.id === numericId
            ? { ...app, status, moderationNote: note.trim(), reviewedAt: Date.now() }
            : app
        ),
      }))
      showToast(
        status === 'Eligible'
          ? `${target.brand} cleared for the daily auction!`
          : `${target.brand} marked as declined.`,
        status === 'Eligible' ? 'success' : 'info'
      )
    },
    [applications, isApiMode, persistData, showToast]
  )

  const deleteApplication = useCallback(
    async (id) => {
      const target = applications.find((p) => sameId(p.id, id))
      if (!target) return
      if (isApiMode) {
        try {
          await deleteListingApi(id)
          setApiListings((prev) => prev.filter((l) => !sameId(l.id, id)))
          showToast(`Removed ${target.brand}.`, 'info')
        } catch (err) {
          showToast(err.response?.data?.error || 'Could not delete submission.', 'error')
        }
        return
      }
      persistData((prev) => ({
        ...prev,
        applications: prev.applications.filter((a) => !sameId(a.id, id)),
      }))
      showToast(`Removed ${target.brand}.`, 'info')
    },
    [applications, isApiMode, persistData, showToast]
  )

  const placeBid = useCallback(
    async (id, rawAmount) => {
      const amount = Number(rawAmount)
      if (isApiMode) {
        try {
          const res = await placeBidApi(id, amount)
          setApiStandings(res.standings || [])
          if (res.wallet && user) {
            setSessionUser({
              ...user,
              tokenBalance: res.wallet.tokenBalance,
              lockedTokens: res.wallet.lockedTokens,
            })
          }
          const refreshed = await fetchAuctionApi()
          setApiBids(refreshed.bids || [])
          showToast(`Bid locked! ${amount.toLocaleString('en-IN')} tokens committed in escrow.`, 'success')
          return true
        } catch (err) {
          showToast(err.response?.data?.error || 'Bid could not be placed.', 'error')
          return false
        }
      }

      const numericId = Number(id)
      const w = getWindowAt(Date.now())
      const app = data.applications.find((a) => a.id === numericId)
      const existing = data.bids.find((b) => b.day === w.day && b.id === numericId)

      if (!w.open) { showToast('Bidding window is closed (9 AM – 4 PM IST).', 'error'); return false }
      if (!app || app.status !== 'Eligible' || app.expires) { showToast('This brand is not eligible to bid right now.', 'error'); return false }
      if (!Number.isInteger(amount) || amount <= (existing?.amount || 0) || amount > MAX_BID_AMOUNT) {
        showToast('Bid must be a whole rupee amount higher than your current bid.', 'error')
        return false
      }

      persistData((prev) => ({
        ...prev,
        bids: [
          ...prev.bids.filter((b) => !(b.day === w.day && b.id === numericId)),
          { id: numericId, brand: app.brand, day: w.day, amount, placedAt: Date.now() },
        ],
      }))
      showToast(`Demo bid of ₹${amount.toLocaleString('en-IN')} recorded for ${app.brand}.`, 'success')
      return true
    },
    [data.applications, data.bids, isApiMode, persistData, showToast, user, setSessionUser]
  )

  const submitInterest = useCallback(
    async (id, note = '') => {
      const target = findProduct(id)
      if (!target || target.archive) return false

      if (isApiMode) {
        if (!user) {
          showToast('Please log in as a Customer to express interest.', 'info')
          return false
        }
        try {
          const created = await createInterestApi(target.id, note.trim(), clientIdRef.current)
          setApiInterests((prev) => [created, ...prev])
          showToast(`Interest saved for ${target.brand}.`, 'success')
          return true
        } catch (err) {
          showToast(err.response?.data?.error || 'Could not save interest.', 'error')
          return false
        }
      }

      const numericId = Number(target.id)
      if (data.interests.some((i) => sameId(i.id, numericId))) {
        showToast('You already registered interest in this brand.', 'info')
        return false
      }
      persistData((prev) => ({
        ...prev,
        interests: [
          { id: numericId, note: note.trim(), createdAt: Date.now() },
          ...prev.interests,
        ],
      }))
      showToast(`Interest saved for ${target.brand}.`, 'success')
      return true
    },
    [data.interests, findProduct, isApiMode, persistData, showToast, user]
  )

  const updateLeadStatus = useCallback(
    async (interestId, status) => {
      if (isApiMode) {
        try {
          const updated = await updateInterestStatusApi(interestId, status)
          setApiInterests((prev) => prev.map((i) => (sameId(i.id, interestId) ? updated : i)))
          showToast(`Lead marked as ${status}.`, 'info')
        } catch (err) {
          showToast(err.response?.data?.error || 'Could not update lead status.', 'error')
        }
        return
      }
      persistData((prev) => ({
        ...prev,
        leadStatus: { ...prev.leadStatus, [interestId]: status },
      }))
      showToast(`Lead marked as ${status}.`, 'info')
    },
    [isApiMode, persistData, showToast]
  )

  const openConfirm = useCallback((options) => setConfirmState(options), [])
  const closeConfirm = useCallback(() => setConfirmState(null), [])

  const resetDemo = useCallback(async () => {
    if (isApiMode) {
      try {
        await resetDemoApi()
        await syncFromBackend()
        showToast('MongoDB demo data reset to defaults.', 'info')
        return
      } catch (err) {
        showToast(err.response?.data?.error || 'Reset failed.', 'error')
        return
      }
    }
    const fresh = createFreshState()
    persistData(fresh)
    showToast('Demo data cleared and reset to defaults.', 'info')
  }, [isApiMode, persistData, showToast, syncFromBackend])

  const shareSite = useCallback(
    async (url = 'https://earlystage.in/', title = 'EarlyStage.in') => {
      try {
        if (navigator.share) { await navigator.share({ title, url }); return }
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(url)
          showToast('Link copied to clipboard!', 'success')
          return
        }
      } catch (err) {
        if (err?.name === 'AbortError') return
      }
      showToast(`Share URL: ${url}`, 'info')
    },
    [showToast]
  )

  const value = useMemo(
    () => ({
      now, windowInfo, catalogue, activeDrops, archivedDrops,
      applications, savedIds, interests, bids, currentStandings,
      storageWarning, backendStatus, toasts, confirmState,
      isSaved, findProduct, toggleSave, submitApplication,
      reviewApplication, deleteApplication, placeBid, submitInterest,
      updateLeadStatus, resetDemo, showToast, dismissToast,
      openConfirm, closeConfirm, shareSite, syncFromBackend,
    }),
    [
      now, windowInfo, catalogue, activeDrops, archivedDrops,
      applications, savedIds, interests, bids, currentStandings,
      storageWarning, backendStatus, toasts, confirmState,
      isSaved, findProduct, toggleSave, submitApplication,
      reviewApplication, deleteApplication, placeBid, submitInterest,
      updateLeadStatus, resetDemo, showToast, dismissToast,
      openConfirm, closeConfirm, shareSite, syncFromBackend,
    ]
  )

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  )
}
