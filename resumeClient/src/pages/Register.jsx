import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CircleAlert, LoaderCircle } from 'lucide-react'
import PasswordInput from '../components/PasswordInput.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { PATHS } from '../routes/paths.js'
import { getErrorMessage } from '../utils/errors.js'

const MIN_PASSWORD = 8

export default function Register() {
  const { register } = useAuth()
  const [form, setForm] = useState({ email: '', password: '', confirm: '' })
  const [touched, setTouched] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const blur = (key) => () => setTouched((t) => ({ ...t, [key]: true }))

  const passwordError = form.password.length > 0 && form.password.length < MIN_PASSWORD
    ? `Use at least ${MIN_PASSWORD} characters.` : ''
  const confirmError = form.confirm && form.confirm !== form.password ? "Passwords don't match." : ''

  const handleSubmit = async (e) => {
    e.preventDefault()
    setTouched({ password: true, confirm: true })
    if (passwordError || confirmError || form.password.length < MIN_PASSWORD) return
    setError('')
    setSubmitting(true)
    try {
      await register({ email: form.email.trim(), password: form.password })
    } catch (err) {
      // The backend rejects a duplicate email with an empty 403.
      setError(
        err.response?.status === 403
          ? 'An account with this email may already exist. Try logging in instead.'
          : getErrorMessage(err, "Couldn't create your account. Please try again."),
      )
      setSubmitting(false)
    }
  }

  return (
    <>
      <h1 className="auth-title serif">Create your account</h1>
      <p className="auth-sub muted">Upload a resume and start tailoring it in minutes.</p>

      {error && (
        <div className="alert alert-error" role="alert">
          <CircleAlert size={17} />
          <span>
            {error}{' '}
            {error.includes('already exist') && <Link to={PATHS.LOGIN}>Log in</Link>}
          </span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email" className="input" type="email" autoComplete="email" required autoFocus
            placeholder="you@example.com" value={form.email} onChange={update('email')}
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <PasswordInput
            id="password" autoComplete="new-password" required placeholder={`At least ${MIN_PASSWORD} characters`}
            value={form.password} onChange={update('password')} onBlur={blur('password')}
            aria-invalid={touched.password && Boolean(passwordError)}
          />
          {touched.password && passwordError && <span className="field-error">{passwordError}</span>}
        </div>
        <div className="field">
          <label htmlFor="confirm">Confirm password</label>
          <PasswordInput
            id="confirm" autoComplete="new-password" required placeholder="Repeat your password"
            value={form.confirm} onChange={update('confirm')} onBlur={blur('confirm')}
            aria-invalid={touched.confirm && Boolean(confirmError)}
          />
          {touched.confirm && confirmError && <span className="field-error">{confirmError}</span>}
        </div>
        <button type="submit" className="btn btn-dark btn-lg btn-block" disabled={submitting}>
          {submitting && <LoaderCircle size={17} className="spin" />}
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="auth-switch muted">
        Already have an account? <Link to={PATHS.LOGIN}>Log in</Link>
      </p>
    </>
  )
}
