import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { PATHS } from './paths.js'

export default function PublicOnlyRoute() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (isAuthenticated) {
    const from = location.state?.from
    const target = from ? `${from.pathname}${from.search ?? ''}` : PATHS.HOME
    return <Navigate to={target} replace />
  }
  return <Outlet />
}
