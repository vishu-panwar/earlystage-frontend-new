import axios from 'axios'

export const AUTH_TOKEN_KEY = 'earlystage-auth-token'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  withCredentials: true,
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  try {
    const token = window.localStorage.getItem(AUTH_TOKEN_KEY)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch {
    // Ignore storage access errors
  }
  return config
})

export default api
