import axios, { AxiosError } from 'axios'

// Base URL for the API server running on port 5000
const API_BASE_URL = 'http://10.160.5.101:4000'

// Create a preconfigured axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false,
})

// Attach Authorization header from localStorage token before every request
api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers = config.headers ?? {}
      config.headers['Authorization'] = `Bearer ${token}`
    }
  } catch (_) {
    // no-op: localStorage might be unavailable in some environments
  }
  return config
})

// Handle common response errors (e.g., invalid/expired token -> 401/403)
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // Token is missing/invalid/expired according to server middleware auth.ts
      // Optionally clear token and redirect to login
      try {
        localStorage.removeItem('token')
      } catch (_) {}
      // If you have a router, you can navigate to login here
      // e.g., window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

