import apiClient from './apiClient.js'

export const authService = {
  /** Returns the JWT access token (the backend sends it as plain text). */
  async login({ email, password }) {
    const { data } = await apiClient.post('/auth/user/login', { email, password }, { responseType: 'text' })
    return typeof data === 'string' ? data.trim() : data
  },

  async register({ email, password }) {
    const { data } = await apiClient.post('/auth/user/register', { email, password })
    return { id: data.id, email: data.email, createdAt: data.createdAt }
  },
}
