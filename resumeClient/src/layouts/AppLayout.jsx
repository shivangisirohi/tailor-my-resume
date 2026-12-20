import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { PanelLeftOpen } from 'lucide-react'
import Sidebar from '../components/Sidebar.jsx'

const KEY = 'resume_sidebar_open'
const isMobile = () => window.matchMedia('(max-width: 860px)').matches

export default function AppLayout() {
  // Desktop: remembered open/closed state. Mobile: a drawer that starts closed.
  const [desktopOpen, setDesktopOpen] = useState(() => localStorage.getItem(KEY) !== 'false')
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  // Close the mobile drawer whenever the route changes (adjusting state during
  // render instead of in an effect avoids an extra render pass).
  const [lastPath, setLastPath] = useState(location.pathname)
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname)
    setMobileOpen(false)
  }

  useEffect(() => {
    localStorage.setItem(KEY, String(desktopOpen))
  }, [desktopOpen])

  const toggle = () => (isMobile() ? setMobileOpen((o) => !o) : setDesktopOpen((o) => !o))
  const close = () => (isMobile() ? setMobileOpen(false) : setDesktopOpen(false))

  return (
    <div className={`app ${desktopOpen ? 'sidebar-open' : 'sidebar-closed'} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-shell">
        <Sidebar onClose={close} onNavigate={() => setMobileOpen(false)} />
      </div>
      {mobileOpen && <div className="scrim" onClick={() => setMobileOpen(false)} aria-hidden="true" />}

      <div className="main">
        <button type="button" className="icon-btn sidebar-toggle" aria-label="Open sidebar" onClick={toggle}>
          <PanelLeftOpen size={18} />
        </button>
        <main className="main-scroll">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
