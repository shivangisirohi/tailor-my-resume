import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, FileText } from 'lucide-react'
import { fileNameFromKey, formatRelative } from '../utils/format.js'

// up: open the menu above the button, for composers at the bottom of the page.
export default function ResumePicker({ resumes, value, onChange, up = false }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const selected = resumes.find((r) => r.id === value)

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  return (
    <div className="picker" ref={ref}>
      <button type="button" className="chip chip-btn" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <FileText size={14} />
        <span className="chip-label">{selected ? fileNameFromKey(selected.key) : 'Choose base resume'}</span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <ul className={`menu picker-menu fade-in ${up ? 'up' : ''}`} role="listbox">
          <li className="menu-label">Base resume</li>
          {resumes.map((r) => (
            <li key={r.id}>
              <button
                type="button" role="option" aria-selected={r.id === value} className="menu-item"
                onClick={() => { onChange(r.id); setOpen(false) }}
              >
                <FileText size={15} />
                <span className="picker-name">{fileNameFromKey(r.key)}</span>
                <span className="faint picker-date">{formatRelative(r.createdAt)}</span>
                {r.id === value && <Check size={15} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
