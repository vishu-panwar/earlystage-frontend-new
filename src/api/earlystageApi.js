import api from './axios'

export async function checkBackendHealth() {
  const { data } = await api.get('/health')
  return data
}

export async function fetchAllListingsApi() {
  const { data } = await api.get('/listings', { params: { status: 'all' } })
  return data.listings || []
}

export async function createListingApi(payload) {
  const { data } = await api.post('/listings', payload)
  return data.listing
}

export async function reviewListingApi(id, status, note = '') {
  const { data } = await api.patch(`/listings/${id}/review`, { status, note })
  return data.listing
}

export async function deleteListingApi(id) {
  const { data } = await api.delete(`/listings/${id}`)
  return data
}

export async function fetchAuctionApi() {
  const { data } = await api.get('/auction')
  return data
}

export async function placeBidApi(listingId, amount) {
  const { data } = await api.post('/auction/bids', { listingId, amount: Number(amount) })
  return data
}

export async function fetchInterestsApi() {
  const { data } = await api.get('/interests')
  return data.interests || []
}

export async function createInterestApi(listingId, note, clientId) {
  const { data } = await api.post('/interests', { listingId, note, clientId })
  return data.interest
}

export async function updateInterestStatusApi(id, status) {
  const { data } = await api.patch(`/interests/${id}`, { status })
  return data.interest
}

export async function fetchSavedApi(clientId) {
  const { data } = await api.get('/saved', { params: { clientId } })
  return data.savedIds || []
}

export async function toggleSavedApi(listingId, clientId) {
  const { data } = await api.post('/saved/toggle', { listingId, clientId })
  return data
}

export async function resetDemoApi() {
  const { data } = await api.post('/demo/reset')
  return data
}
