import api from './axios'

export const walletApi = {
  getWallet() {
    return api.get('/wallet').then((r) => r.data)
  },
  buyTokens(amount) {
    return api.post('/wallet/buy', { amount: Number(amount) }).then((r) => r.data)
  },
  createRazorpayOrder(amount) {
    return api.post('/wallet/razorpay/order', { amount: Number(amount) }).then((r) => r.data)
  },
  verifyRazorpayPayment(payload) {
    return api.post('/wallet/razorpay/verify', payload).then((r) => r.data)
  },
}
