import api from './axios'

export const commerceApi = {
  getCart() {
    return api.get('/cart').then((r) => r.data)
  },
  addToCart(payload) {
    return api.post('/cart', payload).then((r) => r.data)
  },
  updateCartQty(id, quantity) {
    return api.patch(`/cart/${id}`, { quantity }).then((r) => r.data)
  },
  removeCartItem(id) {
    return api.delete(`/cart/${id}`).then((r) => r.data)
  },
  clearCart() {
    return api.delete('/cart').then((r) => r.data)
  },
  checkout(shipping) {
    return api.post('/orders/checkout', shipping).then((r) => r.data)
  },
  getMyOrders() {
    return api.get('/orders/mine').then((r) => r.data.orders || [])
  },
  cancelOrder(id) {
    return api.patch(`/orders/${id}/cancel`).then((r) => r.data.order)
  },
  getMyReturns() {
    return api.get('/orders/returns/mine').then((r) => r.data.returns || [])
  },
  requestReturn(orderId, reason) {
    return api.post(`/orders/${orderId}/return`, { reason }).then((r) => r.data.returnRequest)
  },
  getBrandOrders() {
    return api.get('/orders/brand').then((r) => r.data.orders || [])
  },
  updateOrderStatus(id, status, note = '', trackingNumber = undefined) {
    return api
      .patch(`/orders/${id}/status`, { status, note, trackingNumber })
      .then((r) => r.data.order)
  },
}
