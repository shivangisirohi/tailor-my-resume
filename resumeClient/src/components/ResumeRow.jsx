import { Link } from 'react-router-dom'
import { Eye, Sparkles, Trash2 } from 'lucide-react'
import { RESUME_TYPES } from '../services/resumeService.js'
import { resumeViewPath } from '../routes/paths.js'
import { fileExtension, fileNameFromKey, formatDate, formatRelative } from '../utils/format.js'

// React 19 passes ref as a regular prop.
export default function ResumeRow({ resume, highlighted, onDelete, ref }) {
  const name = fileNameFromKey(resume.key)
  const ext = fileExtension(name)
  const ai = resume.type === RESUME_TYPES.AI_GENERATED
  const badge = ai ? (
    <span className="badge badge-accent"><Sparkles size={12} /> AI tailored</span>
  ) : (
    <span className="badge">Original</span>
  )
  const to = resumeViewPath(resume.id)

  return (
    <li ref={ref} className={`resume-row ${highlighted ? 'highlight' : ''}`}>
      <Link to={to} className="resume-open-area" aria-label={`Open ${name}`}>
        <span className={`file-icon ext-${ext.toLowerCase()}`}>{ext}</span>
        <span className="resume-meta">
          <span className="resume-name" title={name}>{name}</span>
          <span className="resume-sub faint">
            <span className="badge-inline">{badge}</span>
            <span title={formatDate(resume.createdAt)}>Uploaded {formatRelative(resume.createdAt)}</span>
          </span>
        </span>
      </Link>
      <span className="badge-side">{badge}</span>
      <Link to={to} className="icon-btn" aria-label={`View ${name}`} title="View">
        <Eye size={16} />
      </Link>
      <button type="button" className="icon-btn danger" aria-label={`Delete ${name}`} title="Delete" onClick={() => onDelete(resume)}>
        <Trash2 size={16} />
      </button>
    </li>
  )
}
