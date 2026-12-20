import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CircleAlert, Download, ExternalLink, FileText, LoaderCircle, RotateCw, Sparkles, Trash2 } from 'lucide-react'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { useResumes } from '../hooks/useResumes.js'
import { useToast } from '../hooks/useToast.js'
import { RESUME_TYPES, resumeService } from '../services/resumeService.js'
import { PATHS } from '../routes/paths.js'
import { fileExtension, fileNameFromKey, formatDate } from '../utils/format.js'
import { getErrorMessage } from '../utils/errors.js'

export default function ResumeViewer() {
  const { resumeId } = useParams()
  const id = Number(resumeId)
  const navigate = useNavigate()
  const toast = useToast()
  const { resumes, status, remove } = useResumes()
  const resume = resumes.find((r) => r.id === id)

  const [view, setView] = useState({ state: 'loading', url: null, error: null })
  const [busy, setBusy] = useState(null) // 'download' | 'open' | null
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const name = resume ? fileNameFromKey(resume.key) : 'Resume'
  const ext = fileExtension(name)
  const isPdf = ext === 'PDF'

  // Fetch a fresh, short-lived link whenever the resume (or a retry) changes.
  useEffect(() => {
    if (!Number.isFinite(id)) return undefined
    let cancelled = false
    resumeService.getViewUrl(id).then(
      (data) => { if (!cancelled) setView({ state: 'ready', url: data.url, error: null }) },
      (err) => {
        if (cancelled) return
        const notFound = err.response?.status === 404
        setView({
          state: notFound ? 'missing' : 'error',
          url: null,
          error: getErrorMessage(err, "Couldn't open this resume."),
        })
      },
    )
    return () => { cancelled = true }
  }, [id, reloadKey])

  const retry = () => {
    setView({ state: 'loading', url: null, error: null })
    setReloadKey((k) => k + 1)
  }

  // Links expire after a few minutes, so actions always ask for a new one.
  const withFreshUrl = useCallback(async (kind) => {
    setBusy(kind)
    try {
      const { url } = await resumeService.getViewUrl(id, { download: kind === 'download' })
      if (kind === 'download') {
        const a = document.createElement('a')
        a.href = url
        a.rel = 'noopener'
        document.body.appendChild(a)
        a.click()
        a.remove()
      } else {
        window.open(url, '_blank', 'noopener')
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't get a link to this resume."))
    } finally {
      setBusy(null)
    }
  }, [id, toast])

  const confirmDelete = async () => {
    setDeleting(true)
    try {
      await remove(id)
      toast.success('Resume deleted')
      navigate(PATHS.RESUMES, { replace: true })
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't delete that resume."))
      setDeleting(false)
    }
  }

  if (view.state === 'missing' || (status === 'ready' && !resume)) {
    return (
      <div className="page">
        <EmptyState
          icon={FileText}
          title="Resume not found"
          action={<Link to={PATHS.RESUMES} className="btn btn-dark btn-sm">Back to resumes</Link>}
        >
          It may have been deleted, or it belongs to another account.
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="viewer">
      <header className="viewer-bar">
        <Link to={PATHS.RESUMES} className="icon-btn" aria-label="Back to resumes" title="Back to resumes">
          <ArrowLeft size={18} />
        </Link>
        <span className={`file-icon file-icon-sm ext-${ext.toLowerCase()}`}>{ext}</span>
        <div className="viewer-title">
          <h1 title={name}>{name}</h1>
          {resume && (
            <span className="faint">
              {resume.type === RESUME_TYPES.AI_GENERATED
                ? <><Sparkles size={12} /> AI tailored</>
                : 'Original'} · Uploaded {formatDate(resume.createdAt)}
            </span>
          )}
        </div>
        <div className="viewer-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => withFreshUrl('open')} disabled={Boolean(busy)}>
            {busy === 'open' ? <LoaderCircle size={15} className="spin" /> : <ExternalLink size={15} />}
            <span className="hide-sm">Open in new tab</span>
          </button>
          <button type="button" className="btn btn-dark btn-sm" onClick={() => withFreshUrl('download')} disabled={Boolean(busy)}>
            {busy === 'download' ? <LoaderCircle size={15} className="spin" /> : <Download size={15} />}
            <span className="hide-sm">Download</span>
          </button>
          <button type="button" className="icon-btn danger" aria-label="Delete resume" title="Delete" onClick={() => setConfirmOpen(true)}>
            <Trash2 size={16} />
          </button>
        </div>
      </header>

      <div className="viewer-body">
        {view.state === 'loading' && (
          <div className="viewer-status">
            <LoaderCircle size={22} className="spin faint" />
            <span className="muted">Opening resume…</span>
          </div>
        )}

        {view.state === 'error' && (
          <div className="viewer-status">
            <div className="alert alert-error"><CircleAlert size={17} /><span>{view.error}</span></div>
            <button type="button" className="btn btn-outline btn-sm" onClick={retry}><RotateCw size={14} /> Try again</button>
          </div>
        )}

        {view.state === 'ready' && isPdf && (
          <iframe className="viewer-frame" src={view.url} title={name} />
        )}

        {view.state === 'ready' && !isPdf && (
          <div className="viewer-status">
            <EmptyState
              icon={FileText}
              title="Preview isn't available for Word files"
              action={
                <button type="button" className="btn btn-dark btn-sm" onClick={() => withFreshUrl('download')} disabled={Boolean(busy)}>
                  <Download size={15} /> Download {ext}
                </button>
              }
            >
              Browsers can only show PDFs. Download the file to open it in Word or Google Docs.
            </EmptyState>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete resume?"
        message={`"${name}" will be removed from your resumes. This can't be undone.`}
        confirmLabel="Delete"
        danger
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
