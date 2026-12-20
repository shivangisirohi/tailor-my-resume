import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CircleAlert, Info, LoaderCircle } from 'lucide-react'
import PasswordInput from '../components/PasswordInput.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { PATHS } from '../routes/paths.js'
import { getErrorMessage } from '../utils/errors.js'

export default function Login() {
  const { login, sessionExpired, dismissSessionExpired } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      // On success the auth state changes and PublicOnlyRoute redirects.
      await login({ email: form.email.trim(), password: form.password })
    } catch (err) {
      const status = err.response?.status
      // Backend: wrong password -> 404, unknown email -> 403 (empty body).
      setError(
        status === 404 || status === 403 || status === 401
          ? 'Incorrect email or password.'
          : getErrorMessage(err, "Couldn't log you in. Please try again."),
      )
      setSubmitting(false)
    }
  }

  return (
    <>
      <h1 className="auth-title serif">Welcome back</h1>
      <p className="auth-sub muted">Log in to keep tailoring your resumes.</p>

      {sessionExpired && (
        <div className="alert alert-info">
          <Info size={17} />
          <span>Your session ended. Please log in again.</span>
        </div>
      )}
      {error && (
        <div className="alert alert-error" role="alert">
          <CircleAlert size={17} />
          <span>{error}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate={false}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email" className="input" type="email" autoComplete="email" required autoFocus
            placeholder="you@example.com" value={form.email}
            onChange={(e) => { update('email')(e); if (sessionExpired) dismissSessionExpired() }}
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <PasswordInput
            id="password" autoComplete="current-password" required placeholder="Your password"
            value={form.password} onChange={update('password')}
          />
        </div>
        <button type="submit" className="btn btn-dark btn-lg btn-block" disabled={submitting}>
          {submitting && <LoaderCircle size={17} className="spin" />}
          {submitting ? 'Logging in…' : 'Continue'}
        </button>
      </form>

      <p className="auth-switch muted">
        New here? <Link to={PATHS.REGISTER}>Create an account</Link>
      </p>
    </>
  )
}
