import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, LogOut, Monitor, Moon, Sun, User } from 'lucide-react'
import Avatar from './Avatar.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useTheme } from '../hooks/useTheme.js'
import { PATHS } from '../routes/paths.js'
import { displayNameFromEmail } from '../utils/format.js'

const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

export default function UserMenu({ onNavigate }) {
  const { user, logout } = useAuth()
  const { preference, setPreference } = useTheme()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const go = (path) => {
    setOpen(false)
    onNavigate?.()
    navigate(path)
  }

  return (
    <div className="user-menu" ref={ref}>
      {open && (
        <div className="menu fade-in" role="menu">
          <div className="menu-header">
            <span className="muted">{user?.email}</span>
          </div>
          <button type="button" className="menu-item" role="menuitem" onClick={() => go(PATHS.PROFILE)}>
            <User size={16} /> Profile & settings
          </button>
          <div className="menu-sep" />
          <div className="menu-label">Theme</div>
          <div className="segmented" role="radiogroup" aria-label="Theme">
            {THEMES.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={preference === value}
                className={preference === value ? 'active' : ''}
                onClick={() => setPreference(value)}
                title={label}
              >
                <Icon size={15} />
                <span>{label}</span>
              </button>
            ))}
          </div>
          <div className="menu-sep" />
          <button type="button" className="menu-item" role="menuitem" onClick={() => { setOpen(false); logout() }}>
            <LogOut size={16} /> Log out
          </button>
        </div>
      )}
      <button
        type="button"
        className="user-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Avatar email={user?.email} />
        <span className="user-trigger-text">
          <span className="user-name">{displayNameFromEmail(user?.email)}</span>
          <span className="user-email">{user?.email}</span>
        </span>
        <ChevronDown size={16} className="faint" />
      </button>
    </div>
  )
}
