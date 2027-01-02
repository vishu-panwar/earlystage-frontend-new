import api from './axios'

export async function fetchAdminAnalyticsApi(days = 7) {
  const { data } = await api.get('/admin/pro/analytics', { params: { days } })
  return data
}

export async function fetchAdminSiteApi() {
  const { data } = await api.get('/admin/pro/site')
  return data
}

export async function saveAdminSiteDraftApi(draft) {
  const { data } = await api.put('/admin/pro/site/draft', { draft })
  return data
}

export async function publishAdminSiteApi(note) {
  const { data } = await api.post('/admin/pro/site/publish', { note })
  return data
}

export async function discardAdminSiteDraftApi() {
  const { data } = await api.post('/admin/pro/site/discard')
  return data
}

export async function restoreAdminSiteVersionApi(version) {
  const { data } = await api.post(`/admin/pro/site/restore/${version}`)
  return data
}

export async function saveAdminSiteRulesApi(rules) {
  const { data } = await api.put('/admin/pro/site/rules', rules)
  return data
}

export async function updateAdminAuctionRulesApi(payload) {
  const { data } = await api.patch('/admin/pro/auction-rules', payload)
  return data
}

export async function updateAdminClockApi(preset) {
  const { data } = await api.put('/admin/pro/clock', { preset })
  return data
}

export async function fetchAdminMediaApi() {
  const { data } = await api.get('/admin/pro/media')
  return data
}

export async function uploadAdminMediaApi(title, dataUrl) {
  const { data } = await api.post('/admin/pro/media', { title, dataUrl })
  return data.asset
}

export async function deleteAdminMediaApi(id) {
  const { data } = await api.delete(`/admin/pro/media/${id}`)
  return data
}

export async function fetchAdminCouponsApi(params = {}) {
  const { data } = await api.get('/admin/pro/coupons', { params })
  return data
}

export async function createAdminCouponApi(payload) {
  const { data } = await api.post('/admin/pro/coupons', payload)
  return data.coupon
}

export async function updateAdminCouponApi(id, payload) {
  const { data } = await api.patch(`/admin/pro/coupons/${id}`, payload)
  return data.coupon
}

export async function deleteAdminCouponApi(id) {
  const { data } = await api.delete(`/admin/pro/coupons/${id}`)
  return data
}

export async function fetchAdminInventoryApi(params = {}) {
  const { data } = await api.get('/admin/pro/inventory', { params })
  return data
}

export async function createAdminProductApi(payload) {
  const { data } = await api.post('/admin/pro/inventory', payload)
  return data.item
}

export async function updateAdminProductApi(id, payload) {
  const { data } = await api.patch(`/admin/pro/inventory/${id}`, payload)
  return data.item
}

export async function runAdminBulkActionApi(payload) {
  const { data } = await api.post('/admin/pro/bulk', payload)
  return data
}

export async function fetchAdminReturnsApi(params = {}) {
  const { data } = await api.get('/admin/pro/returns', { params })
  return data
}

export async function createAdminReturnApi(payload) {
  const { data } = await api.post('/admin/pro/returns', payload)
  return data.returnRequest
}

export async function updateAdminReturnApi(id, payload) {
  const { data } = await api.patch(`/admin/pro/returns/${id}`, payload)
  return data.returnRequest
}

export async function adjustAdminWalletApi(userId, payload) {
  const { data } = await api.post(`/admin/pro/wallets/${userId}/adjust`, payload)
  return data
}

export async function fetchAdminTeamApi() {
  const { data } = await api.get('/admin/pro/team')
  return data.team || []
}

export async function revokeAdminTeamSessionsApi(id, reason) {
  const { data } = await api.patch(`/admin/pro/team/${id}/revoke`, { reason })
  return data
}

export async function exportAdminBackupApi(reason) {
  const response = await api.post('/admin/pro/backup', { reason }, { responseType: 'blob' })
  return response.data
}

export async function fetchPublicSiteConfigApi() {
  const { data } = await api.get('/site/public')
  return data
}

export async function validateCouponApi(code, subtotal) {
  const { data } = await api.post('/site/coupons/validate', { code, subtotal })
  return data
}

export async function searchAdminProApi(q) {
  const { data } = await api.get('/admin/pro/search', { params: { q } })
  return data.results || []
}

export async function createAdminServiceApi(payload) {
  const { data } = await api.post('/admin/pro/services', payload)
  return data.service
}

export async function updateAdminServiceApi(id, payload) {
  const { data } = await api.patch(`/admin/pro/services/${id}`, payload)
  return data.service
}

export async function deleteAdminServiceApi(id) {
  const { data } = await api.delete(`/admin/pro/services/${id}`)
  return data
}

export function downloadCsvFile(filename, headers, rows) {
  const escapeCell = (val) => {
    const s = String(val ?? '').replace(/\r?\n/g, ' ')
    // Guard against CSV formula injection (Excel/Sheets)
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
    return `"${safe.replace(/"/g, '""')}"`
  }
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
