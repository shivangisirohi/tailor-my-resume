// The backend answers most failures with an empty body (often 403), so turn
// status codes into messages a person can act on.
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback
  if (error.code === 'ERR_NETWORK' || !error.response) {
    return "Can't reach the server. Check your connection and that the backend is running."
  }
  const { status, data } = error.response
  if (typeof data === 'string' && data.trim() && !data.trim().startsWith('<')) return data
  if (data && typeof data === 'object' && data.message) return data.message
  if (status >= 500) return 'The server ran into a problem. Please try again in a moment.'
  return fallback
}
