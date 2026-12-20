import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, LoaderCircle, Sparkles } from 'lucide-react'
import { useResumes } from '../hooks/useResumes.js'
import { useToast } from '../hooks/useToast.js'
import { resumeService } from '../services/resumeService.js'
import { resumeViewPath } from '../routes/paths.js'
import { fileNameFromKey } from '../utils/format.js'
import { getErrorMessage } from '../utils/errors.js'

/** The tailored resume a reply produced. */
export default function ResumeCard({ resumeId }) {
  const { resumes, status, refreshing } = useResumes()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const resume = resumes.find((r) => r.id === resumeId)

  if (!resume) {
    return status === 'ready' && !refreshing
      ? <p className="faint resume-card-gone">This version was deleted from your resumes.</p>
      : <div className="skeleton resume-card-skeleton" />
  }

  const name = fileNameFromKey(resume.key)
  const download = async () => {
    setBusy(true)
    try {
      const { url } = await resumeService.getViewUrl(resumeId, { download: true })
      const a = document.createElement('a')
      a.href = url
      a.rel = 'noopener'
      document.body.appendChild(a)
      a.click()
      a.remove()
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't download this resume."))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="resume-row resume-card">
      <Link to={resumeViewPath(resumeId)} className="resume-open-area" aria-label={`Open ${name}`}>
        <span className="file-icon ext-pdf">PDF</span>
        <span className="resume-meta">
          <span className="resume-name" title={name}>{name}</span>
          <span className="resume-sub faint"><Sparkles size={12} /> AI tailored · Click to open</span>
        </span>
      </Link>
      <button type="button" className="icon-btn" aria-label={`Download ${name}`} title="Download" onClick={download} disabled={busy}>
        {busy ? <LoaderCircle size={16} className="spin" /> : <Download size={16} />}
      </button>
    </div>
  )
}
