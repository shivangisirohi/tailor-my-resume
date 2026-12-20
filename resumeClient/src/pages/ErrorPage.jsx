import { Link, useRouteError } from 'react-router-dom'
import Logo from '../components/Logo.jsx'
import { PATHS } from '../routes/paths.js'

export default function ErrorPage() {
  const error = useRouteError()
  if (import.meta.env.DEV) console.error(error)
  return (
    <div className="center-screen">
      <Logo size={34} withText={false} />
      <h1 className="serif">Something went wrong</h1>
      <p className="muted">{error?.statusText || error?.message || 'An unexpected error occurred.'}</p>
      <div className="row-gap">
        <button type="button" className="btn btn-outline" onClick={() => window.location.reload()}>Reload</button>
        <Link to={PATHS.LANDING} className="btn btn-dark">Go home</Link>
      </div>
    </div>
  )
}
