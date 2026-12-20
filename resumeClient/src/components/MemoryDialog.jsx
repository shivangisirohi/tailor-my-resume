import { useEffect, useRef } from 'react'
import MessageText from './MessageText.jsx'

/** Shows the summary the AI keeps of this chat, so the user can see what it will remember. */
export default function MemoryDialog({ open, summary, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog ref={ref} className="dialog dialog-wide" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose() }}>
      <div className="dialog-body">
        <h2 className="dialog-title">Chat summary</h2>
        <p className="muted">What the AI remembers from this chat. It updates after every message.</p>
        <div className="memory-text"><MessageText text={summary} /></div>
        <div className="dialog-actions">
          <button type="button" className="btn btn-dark" onClick={onClose}>Close</button>
        </div>
      </div>
    </dialog>
  )
}
