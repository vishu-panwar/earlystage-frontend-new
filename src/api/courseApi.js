import api from './axios'

export const courseApi = {
  submitRequest(payload) {
    return api.post('/course/requests', payload).then((r) => r.data)
  },
}
