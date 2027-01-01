import api from './axios'

export const registryApi = {
  list(params = {}) {
    return api.get('/registry', { params }).then((r) => r.data)
  },
  mapData() {
    return api.get('/registry/map').then((r) => r.data)
  },
  getBySlug(slug) {
    return api.get(`/registry/${encodeURIComponent(slug)}`).then((r) => r.data)
  },
  slugCheck(slug, excludeId = '') {
    return api
      .get('/registry/slug-check', { params: { slug, excludeId } })
      .then((r) => r.data)
  },
  mine() {
    return api.get('/registry/mine').then((r) => r.data)
  },
  create(payload) {
    return api.post('/registry', payload).then((r) => r.data)
  },
  update(id, payload) {
    return api.put(`/registry/${id}`, payload).then((r) => r.data)
  },
  remove(id) {
    return api.delete(`/registry/${id}`).then((r) => r.data)
  },
  toggleFollow(id) {
    return api.post(`/registry/${id}/follow`).then((r) => r.data)
  },
  toggleSave(id) {
    return api.post(`/registry/${id}/save`).then((r) => r.data)
  },
  addReview(id, payload) {
    return api.post(`/registry/${id}/reviews`, payload).then((r) => r.data)
  },
  verify(id, verified) {
    return api.patch(`/registry/${id}/verify`, { verified }).then((r) => r.data)
  },
  pressKitUrl(slug) {
    return `/api/registry/${encodeURIComponent(slug)}/press-kit`
  },
}
