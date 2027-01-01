import { STORAGE_KEY } from './constants'

const CLIENT_ID_KEY = 'earlystage-client-id'

export function getClientId() {
  try {
    let id = window.localStorage.getItem(CLIENT_ID_KEY)
    if (!id) {
      id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `es-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
      window.localStorage.setItem(CLIENT_ID_KEY, id)
    }
    return id
  } catch {
    return 'default'
  }
}

export function createFreshState() {
  return {
    started: Date.now(),
    saved: [],
    interests: [],
    applications: [],
    leadStatus: {},
    bids: [],
  }
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createFreshState()
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return createFreshState()
    return {
      started: Number(parsed.started) || Date.now(),
      saved: Array.isArray(parsed.saved) ? parsed.saved : [],
      interests: Array.isArray(parsed.interests) ? parsed.interests : [],
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
      leadStatus:
        parsed.leadStatus && typeof parsed.leadStatus === 'object'
          ? parsed.leadStatus
          : {},
      bids: Array.isArray(parsed.bids) ? parsed.bids : [],
    }
  } catch {
    return createFreshState()
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
