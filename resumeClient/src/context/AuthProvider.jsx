import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './contexts.js'
import { authService } from '../services/authService.js'
import { setSessionExpiredHandler } from '../services/apiClient.js'
import { tokenStorage } from '../utils/tokenStorage.js'
import { decodeToken, isTokenExpired } from '../utils/jwt.js'

function readStoredToken() {
  const token = tokenStorage.get()
  if (!token || isTokenExpired(token)) {
    tokenStorage.clear()
    return null
  }
  return token
}

// True when the browser still held a token from an earlier visit that has since expired.
const hadExpiredToken = () => {
  const token = tokenStorage.get()
  return Boolean(token) && isTokenExpired(token)
}

export function AuthProvider({ children }) {
  const [sessionExpired, setSessionExpired] = useState(hadExpiredToken)
  const [token, setToken] = useState(readStoredToken)

  const user = useMemo(() => (token ? decodeToken(token) : null), [token])

  const clearSession = useCallback(() => {
    tokenStorage.clear()
    setToken(null)
  }, [])

  const expireSession = useCallback(() => {
    clearSession()
    setSessionExpired(true)
  }, [clearSession])

  // Let the API client end the session when the server rejects an expired token.
  useEffect(() => {
    setSessionExpiredHandler(expireSession)
  }, [expireSession])

  // The access token is short-lived and there is no refresh endpoint yet,
  // so sign out the moment it expires instead of failing on the next request.
  useEffect(() => {
    if (!user?.expiresAt) return undefined
    const ms = user.expiresAt - Date.now()
    if (ms <= 0) return undefined
    const id = setTimeout(expireSession, Math.min(ms, 2_147_000_000))
    return () => clearTimeout(id)
  }, [user, expireSession])

  // Keep tabs in sync: signing out in one tab signs out the others.
  useEffect(() => {
    const onStorage = () => setToken(readStoredToken())
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const login = useCallback(async (credentials) => {
    const newToken = await authService.login(credentials)
    if (!newToken || !decodeToken(newToken)) throw new Error('The server returned an invalid token.')
    tokenStorage.set(newToken)
    setSessionExpired(false)
    setToken(newToken)
  }, [])

  const register = useCallback(
    async (credentials) => {
      await authService.register(credentials)
      await login(credentials)
    },
    [login],
  )

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      sessionExpired,
      dismissSessionExpired: () => setSessionExpired(false),
      login,
      register,
      logout: clearSession,
    }),
    [token, user, sessionExpired, login, register, clearSession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
