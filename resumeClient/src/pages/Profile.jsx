import { useEffect, useState } from 'react'
import { Clock, FileText, LogOut, Mail, Monitor, Moon, ShieldCheck, Sparkles, Sun } from 'lucide-react'
import Avatar from '../components/Avatar.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useResumes } from '../hooks/useResumes.js'
import { useTheme } from '../hooks/useTheme.js'
import { RESUME_TYPES } from '../services/resumeService.js'
import { displayNameFromEmail } from '../utils/format.js'

const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

function useCountdown(target) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15000)
    return () => clearInterval(id)
  }, [])
  if (!target) return ''
  const min = Math.max(0, Math.round((target - now) / 60000))
  if (min < 1) return 'less than a minute'
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  return `${h} hr ${min % 60} min`
}

export default function Profile() {
  const { user, logout } = useAuth()
  const { resumes } = useResumes()
  const { preference, setPreference } = useTheme()
  const remaining = useCountdown(user?.expiresAt)

  const aiCount = resumes.filter((r) => r.type === RESUME_TYPES.AI_GENERATED).length
  const originalCount = resumes.length - aiCount

  return (
    <div className="page page-narrow">
      <header className="page-header">
        <div>
          <h1 className="page-title serif">Profile</h1>
          <p className="muted">Your account and preferences.</p>
        </div>
      </header>

      <section className="card profile-hero">
        <Avatar email={user?.email} size={56} />
        <div>
          <h2 className="profile-name serif">{displayNameFromEmail(user?.email)}</h2>
          <p className="muted">{user?.email}</p>
        </div>
      </section>

      <section className="stats">
        <div className="stat">
          <FileText size={18} className="faint" />
          <span className="stat-value">{originalCount}</span>
          <span className="muted">Original resume{originalCount === 1 ? '' : 's'}</span>
        </div>
        <div className="stat">
          <Sparkles size={18} className="faint" />
          <span className="stat-value">{aiCount}</span>
          <span className="muted">AI-tailored version{aiCount === 1 ? '' : 's'}</span>
        </div>
      </section>

      <section className="card">
        <h3 className="card-title">Account</h3>
        <dl className="details">
          <div className="detail-row">
            <dt><Mail size={16} /> Email</dt>
            <dd>{user?.email}</dd>
          </div>
          <div className="detail-row">
            <dt><ShieldCheck size={16} /> Account ID</dt>
            <dd>#{user?.id}</dd>
          </div>
          <div className="detail-row">
            <dt><Clock size={16} /> Session</dt>
            <dd>Signs out automatically in {remaining}</dd>
          </div>
        </dl>
      </section>

      <section className="card">
        <h3 className="card-title">Appearance</h3>
        <div className="theme-options" role="radiogroup" aria-label="Theme">
          {THEMES.map(({ value, label, icon: Icon }) => (
            <button
              key={value} type="button" role="radio" aria-checked={preference === value}
              className={`theme-option ${preference === value ? 'active' : ''}`}
              onClick={() => setPreference(value)}
            >
              <span className={`theme-swatch swatch-${value}`}><Icon size={16} /></span>
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="card card-row">
        <div>
          <h3 className="card-title">Log out</h3>
          <p className="muted">Sign out of Resumind on this device.</p>
        </div>
        <button type="button" className="btn btn-outline" onClick={logout}><LogOut size={16} /> Log out</button>
      </section>
    </div>
  )
}
