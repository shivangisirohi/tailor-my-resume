import axios from 'axios'
import { tokenStorage } from '../utils/tokenStorage.js'
import { isTokenExpired } from '../utils/jwt.js'

// In dev, Vite proxies /api, /auth/user and /s3 to Spring Boot (see vite.config.js).
// Set VITE_API_BASE_URL when the backend lives on another origin.
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  headers: { 'Content-Type': 'application/json' },
})

let onSessionExpired = () => {}
export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler
}

apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const token = tokenStorage.get()
    // The backend replies 403 (not 401) when the token is missing or expired.
    // It also uses 403 for other failures, so only end the session when the
    // token really has expired.
    if ((status === 401 || status === 403) && token && isTokenExpired(token)) {
      onSessionExpired()
    }
    return Promise.reject(error)
  },
)

export default apiClient
