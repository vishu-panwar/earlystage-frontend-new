import api from './axios'

export const brandCommerceApi = {
  get() {
    return api.get('/brand-commerce').then((r) => r.data)
  },
  savePayment(payload) {
    return api.put('/brand-commerce/payment', payload).then((r) => r.data)
  },
  saveShipping(payload) {
    return api.put('/brand-commerce/shipping', payload).then((r) => r.data)
  },
  saveCompliance(payload) {
    return api.put('/brand-commerce/compliance', payload).then((r) => r.data)
  },
  saveLegal(payload) {
    return api.put('/brand-commerce/legal', payload).then((r) => r.data)
  },
}
