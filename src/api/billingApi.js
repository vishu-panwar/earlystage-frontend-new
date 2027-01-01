import api from './axios'

export const billingApi = {
  get(portal) {
    return api.get('/billing', { params: { portal } }).then((r) => r.data)
  },
  switchPlan(payload) {
    return api.post('/billing/plan', payload).then((r) => r.data)
  },
  updateAutopay(payload) {
    return api.patch('/billing/autopay', payload).then((r) => r.data)
  },
  updateDetails(payload) {
    return api.patch('/billing/details', payload).then((r) => r.data)
  },
  addMethod(payload) {
    return api.post('/billing/methods', payload).then((r) => r.data)
  },
  setDefaultMethod(id, portal) {
    return api.patch(`/billing/methods/${id}/default`, { portal }).then((r) => r.data)
  },
  removeMethod(id, portal) {
    return api.delete(`/billing/methods/${id}`, { params: { portal } }).then((r) => r.data)
  },
}
