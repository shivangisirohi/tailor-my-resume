import { Link, Outlet } from 'react-router-dom'
import Logo from '../components/Logo.jsx'
import { PATHS } from '../routes/paths.js'

export default function AuthLayout() {
  return (
    <div className="auth-shell">
      <Link to={PATHS.LANDING} className="auth-logo">
        <Logo size={30} />
      </Link>
      <div className="auth-body fade-in">
        <Outlet />
      </div>
      <p className="auth-foot faint">Tailor your resume to every job description.</p>
    </div>
  )
}
