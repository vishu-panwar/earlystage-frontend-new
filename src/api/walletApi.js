import api from './axios'

export const walletApi = {
  getWallet() {
    return api.get('/wallet').then((r) => r.data)
  },
  buyTokens(amount) {
    return api.post('/wallet/buy', { amount: Number(amount) }).then((r) => r.data)
  },
}
