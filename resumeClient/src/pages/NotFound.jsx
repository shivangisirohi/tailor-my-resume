import { Link } from 'react-router-dom'
import Logo from '../components/Logo.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { PATHS } from '../routes/paths.js'

export default function NotFound() {
  const { isAuthenticated } = useAuth()
  return (
    <div className="center-screen">
      <Logo size={34} withText={false} />
      <h1 className="serif">Page not found</h1>
      <p className="muted">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <Link to={isAuthenticated ? PATHS.HOME : PATHS.LANDING} className="btn btn-dark">Go home</Link>
    </div>
  )
}
