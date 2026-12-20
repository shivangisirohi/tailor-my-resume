// Reads the payload of the backend's access token: { sub: userId, email, iat, exp }.
// This only decodes it for display and expiry checks; the server still verifies it.
export function decodeToken(token) {
  try {
    const part = token.split('.')[1]
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'))
    const payload = JSON.parse(json)
    return {
      id: Number(payload.sub),
      email: payload.email ?? '',
      issuedAt: payload.iat ? payload.iat * 1000 : null,
      expiresAt: payload.exp ? payload.exp * 1000 : null,
    }
  } catch {
    return null
  }
}

export function isTokenExpired(token, skewMs = 5000) {
  const data = token && decodeToken(token)
  if (!data?.expiresAt) return true
  return Date.now() >= data.expiresAt - skewMs
}
