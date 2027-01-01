import api from './axios'

export async function fetchAdminStatsApi() {
  const { data } = await api.get('/admin/stats')
  return data
}

export async function fetchAdminUsersApi(params = {}) {
  const { data } = await api.get('/admin/users', { params })
  return data
}

export async function fetchAdminUserDetailApi(id) {
  const { data } = await api.get(`/admin/users/${id}`)
  return data
}

export async function revealUserPiiApi(id, reason) {
  const { data } = await api.post(`/admin/users/${id}/reveal`, { reason })
  return data
}

export async function updateUserRoleApi(id, role, reason) {
  const { data } = await api.patch(`/admin/users/${id}/role`, { role, reason })
  return data
}

export async function updateUserStatusApi(id, accountStatus, reason) {
  const { data } = await api.patch(`/admin/users/${id}/status`, { accountStatus, reason })
  return data
}

export async function exportUserDataApi(id) {
  const response = await api.get(`/admin/users/${id}/export`, { responseType: 'blob' })
  return response.data
}

export async function eraseUserApi(id, confirm, reason) {
  const { data } = await api.post(`/admin/users/${id}/erase`, { confirm, reason })
  return data
}

export async function fetchAuditLogsApi(action = 'all') {
  const { data } = await api.get('/admin/audit-logs', { params: { action } })
  return data.logs || []
}

export async function fetchAdminGrievancesApi() {
  const { data } = await api.get('/admin/grievances')
  return data.grievances || []
}

export async function updateAdminGrievanceApi(id, payload) {
  const { data } = await api.patch(`/admin/grievances/${id}`, payload)
  return data.grievance
}

// Self-service DPDP rights endpoints (for Brands & Customers)
export async function selfExportDataApi() {
  const { data } = await api.get('/auth/dpdp/export')
  return data
}

export async function fetchMyGrievancesApi() {
  const { data } = await api.get('/auth/dpdp/grievances')
  return data.grievances || []
}

export async function submitMyGrievanceApi(payload) {
  const { data } = await api.post('/auth/dpdp/grievances', payload)
  return data.grievance
}

// Extended CTO Admin Portal APIs
export async function fetchAdminRegistryApi(params = {}) {
  const { data } = await api.get('/admin/registry', { params })
  return data
}

export async function verifyAdminBrandApi(id, payload) {
  const { data } = await api.patch(`/admin/registry/${id}/verify`, payload)
  return data
}

export async function fetchAdminWalletsApi(params = {}) {
  const { data } = await api.get('/admin/wallets', { params })
  return data
}

export async function fetchAdminBillingApi(params = {}) {
  const { data } = await api.get('/admin/billing', { params })
  return data
}

export async function fetchAdminCourseRequestsApi(params = {}) {
  const { data } = await api.get('/admin/course-requests', { params })
  return data
}

export async function updateAdminCourseRequestApi(id, status) {
  const { data } = await api.patch(`/admin/course-requests/${id}`, { status })
  return data.request
}

export async function fetchAdminAuctionApi() {
  const { data } = await api.get('/admin/auction')
  return data
}
