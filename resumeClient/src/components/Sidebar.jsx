import { NavLink, Link } from 'react-router-dom'
import { FileText, LoaderCircle, PanelLeftClose, SquarePen, User } from 'lucide-react'
import Logo from './Logo.jsx'
import UserMenu from './UserMenu.jsx'
import { useChats } from '../hooks/useChats.js'
import { useResumes } from '../hooks/useResumes.js'
import { PATHS, chatPath, resumeViewPath } from '../routes/paths.js'
import { fileNameFromKey } from '../utils/format.js'

export default function Sidebar({ onClose, onNavigate }) {
  const { resumes, status } = useResumes()
  const { chats, status: chatStatus, turns } = useChats()
  const recent = resumes.slice(0, 6)

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <Link to={PATHS.HOME} onClick={onNavigate} className="sidebar-brand">
          <Logo size={26} />
        </Link>
        <button type="button" className="icon-btn" aria-label="Close sidebar" onClick={onClose}>
          <PanelLeftClose size={18} />
        </button>
      </div>

      <nav className="sidebar-nav">
        <NavLink to={PATHS.HOME} onClick={onNavigate} className="nav-item nav-item-new">
          <span className="nav-new-icon"><SquarePen size={15} /></span>
          New tailored resume
        </NavLink>
        <NavLink to={PATHS.RESUMES} onClick={onNavigate} className="nav-item">
          <FileText size={18} /> Resumes
          {resumes.length > 0 && <span className="nav-count">{resumes.length}</span>}
        </NavLink>
        <NavLink to={PATHS.PROFILE} onClick={onNavigate} className="nav-item">
          <User size={18} /> Profile
        </NavLink>
      </nav>

      <div className="sidebar-section">
        <div className="sidebar-heading">Chats</div>
        {chatStatus === 'loading' && (
          <div className="sidebar-skeletons">
            <div className="skeleton" style={{ height: 14, width: '70%' }} />
            <div className="skeleton" style={{ height: 14, width: '82%' }} />
          </div>
        )}
        {chatStatus === 'ready' && chats.length === 0 && (
          <p className="sidebar-empty">Your tailoring chats will show up here.</p>
        )}
        {chatStatus === 'error' && <p className="sidebar-empty">Couldn&apos;t load your chats.</p>}
        <ul className="recent-list">
          {chats.map((c) => (
            <li key={c.id}>
              <NavLink to={chatPath(c.id)} onClick={onNavigate} className="recent-item recent-chat" title={c.chatName}>
                <span className="recent-chat-name">{c.chatName || 'Untitled chat'}</span>
                {turns[c.id] && !turns[c.id].error && <LoaderCircle size={13} className="spin" aria-label="Writing a reply" />}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="sidebar-heading sidebar-heading-next">Recent resumes</div>
        {status === 'loading' && (
          <div className="sidebar-skeletons">
            <div className="skeleton" style={{ height: 14, width: '80%' }} />
            <div className="skeleton" style={{ height: 14, width: '65%' }} />
            <div className="skeleton" style={{ height: 14, width: '72%' }} />
          </div>
        )}
        {status !== 'loading' && recent.length === 0 && (
          <p className="sidebar-empty">Uploaded resumes will show up here.</p>
        )}
        <ul className="recent-list">
          {recent.map((r) => (
            <li key={r.id}>
              <NavLink to={resumeViewPath(r.id)} onClick={onNavigate} className="recent-item" title={fileNameFromKey(r.key)}>
                {fileNameFromKey(r.key)}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      <div className="sidebar-bottom">
        <UserMenu onNavigate={onNavigate} />
      </div>
    </aside>
  )
}
