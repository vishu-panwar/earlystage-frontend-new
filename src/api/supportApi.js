import api from './axios'

export const supportApi = {
  myTickets: () => api.get('/support/mine').then((r) => r.data),
  create: (payload) => api.post('/support', payload).then((r) => r.data),
  lookup: (id, email) => api.post('/support/lookup', { id, email }).then((r) => r.data),
  reply: (id, email, message) => api.post('/support/reply', { id, email, message }).then((r) => r.data),
  setStatus: (id, email, action) => api.post('/support/status', { id, email, action }).then((r) => r.data),
  adminList: (params = {}) => api.get('/support/admin', { params }).then((r) => r.data),
  adminUpdate: (id, payload) => api.patch(`/support/admin/${id}`, payload).then((r) => r.data),
  attachmentUrl: (ticketCode, index, email) => {
    const base = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '')
    const qs = email ? `?email=${encodeURIComponent(email)}` : ''
    return `${base}/support/file/${encodeURIComponent(ticketCode)}/${index}${qs}`
  },
}
