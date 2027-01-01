import api from './axios'

export async function getAuthConfigApi() {
  const { data } = await api.get('/auth/config')
  return data
}

export async function getMeApi() {
  const { data } = await api.get('/auth/me')
  return data.user
}

export async function signupApi(payload) {
  const { data } = await api.post('/auth/signup', payload)
  return data
}

export async function requestSignupOtpApi(payload) {
  const { data } = await api.post('/auth/signup/request-otp', payload)
  return data
}

export async function verifySignupOtpApi(payload) {
  const { data } = await api.post('/auth/signup/verify-otp', payload)
  return data
}

export async function loginApi(payload) {
  const { data } = await api.post('/auth/login', payload)
  return data
}

export async function requestLoginOtpApi(payload) {
  const { data } = await api.post('/auth/login/request-otp', payload)
  return data
}

export async function verifyLoginOtpApi(payload) {
  const { data } = await api.post('/auth/login/verify-otp', payload)
  return data
}

export async function requestResetOtpApi(payload) {
  const { data } = await api.post('/auth/password/request-otp', payload)
  return data
}

export async function verifyResetOtpApi(payload) {
  const { data } = await api.post('/auth/password/verify-otp', payload)
  return data
}

export async function resetPasswordApi(payload) {
  const { data } = await api.post('/auth/password/reset', payload)
  return data
}

export async function getSecurityActivityApi() {
  const { data } = await api.get('/auth/security')
  return data
}

export async function revokeOtherSessionsApi() {
  const { data } = await api.post('/auth/sessions/revoke-all')
  return data
}

export async function resendOtpApi(payload) {
  const { data } = await api.post('/auth/otp/resend', payload)
  return data
}

export async function googleAuthApi(payload) {
  const { data } = await api.post('/auth/google', payload)
  return data
}

export async function exchangeOAuthHandoffApi(handoff) {
  const { data } = await api.post('/auth/google/exchange', { handoff })
  return data
}

export async function updateProfileApi(payload) {
  const { data } = await api.patch('/auth/profile', payload)
  return data
}

export async function selectRoleApi(role) {
  const { data } = await api.patch('/auth/role', { role })
  return data
}

export async function logoutApi() {
  const { data } = await api.post('/auth/logout')
  return data
}
