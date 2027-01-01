import api from './axios'

export async function fetchServicesApi(params = {}) {
  const { data } = await api.get('/services', { params })
  return data.services || []
}

export async function fetchSavedServicesApi() {
  const { data } = await api.get('/services/saved')
  return data.savedSlugs || []
}

export async function toggleSavedServiceApi(serviceSlug) {
  const { data } = await api.post('/services/saved/toggle', { serviceSlug })
  return data
}

export async function fetchServiceEnquiriesApi() {
  const { data } = await api.get('/services/enquiries')
  return data.enquiries || []
}

export async function createServiceEnquiryApi(payload) {
  const { data } = await api.post('/services/enquiries', payload)
  return data.enquiry
}

export async function updateServiceEnquiryApi(id, payload) {
  const { data } = await api.patch(`/services/enquiries/${id}`, payload)
  return data.enquiry
}

export async function deleteServiceEnquiryApi(id) {
  const { data } = await api.delete(`/services/enquiries/${id}`)
  return data
}
