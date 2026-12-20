import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { PATHS } from './paths.js'

export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    // Remember where the user was headed so we can return them after sign-in.
    return <Navigate to={PATHS.LOGIN} replace state={{ from: location }} />
  }
  return <Outlet />
}
