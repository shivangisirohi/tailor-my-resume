import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, CircleAlert, FileText, RotateCw, Search } from 'lucide-react'
import UploadDropzone from '../components/UploadDropzone.jsx'
import ResumeRow from '../components/ResumeRow.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { useResumes } from '../hooks/useResumes.js'
import { useToast } from '../hooks/useToast.js'
import { RESUME_TYPES } from '../services/resumeService.js'
import { fileNameFromKey } from '../utils/format.js'
import { getErrorMessage } from '../utils/errors.js'

const PAGE_SIZE = 8
const FILTERS = [
  { value: 'all', label: 'All' },
  { value: RESUME_TYPES.ORIGINAL, label: 'Original' },
  { value: RESUME_TYPES.AI_GENERATED, label: 'AI tailored' },
]

export default function Resumes() {
  const { resumes, status, error, refresh, remove } = useResumes()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const highlightId = Number(params.get('highlight')) || null
  const rowRefs = useRef(new Map())

  const counts = useMemo(() => ({
    all: resumes.length,
    [RESUME_TYPES.ORIGINAL]: resumes.filter((r) => r.type !== RESUME_TYPES.AI_GENERATED).length,
    [RESUME_TYPES.AI_GENERATED]: resumes.filter((r) => r.type === RESUME_TYPES.AI_GENERATED).length,
  }), [resumes])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return resumes.filter((r) => {
      if (filter === RESUME_TYPES.AI_GENERATED && r.type !== RESUME_TYPES.AI_GENERATED) return false
      if (filter === RESUME_TYPES.ORIGINAL && r.type === RESUME_TYPES.AI_GENERATED) return false
      return !q || fileNameFromKey(r.key).toLowerCase().includes(q)
    })
  }, [resumes, filter, query])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount - 1)
  const visible = filtered.slice(currentPage * PAGE_SIZE, currentPage * PAGE_SIZE + PAGE_SIZE)

  // When arriving from a sidebar link (?highlight=id), switch to the page that
  // holds that resume. Done during render so it lands before the first paint.
  const [handledHighlight, setHandledHighlight] = useState(null)
  if (highlightId && highlightId !== handledHighlight && status === 'ready') {
    setHandledHighlight(highlightId)
    const index = filtered.findIndex((r) => r.id === highlightId)
    if (index !== -1) setPage(Math.floor(index / PAGE_SIZE))
  }

  // Scroll the highlighted row into view, then drop the highlight from the URL
  // once the flash animation has played.
  useEffect(() => {
    if (!highlightId || status !== 'ready') return undefined
    rowRefs.current.get(highlightId)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const t = setTimeout(() => {
      setParams({}, { replace: true })
      setHandledHighlight(null)
    }, 2200)
    return () => clearTimeout(t)
  }, [highlightId, status, currentPage, setParams])

  const confirmDelete = async () => {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await remove(pendingDelete.id)
      toast.success('Resume deleted')
      setPendingDelete(null)
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't delete that resume."))
    } finally {
      setDeleting(false)
    }
  }

  const changeFilter = (value) => { setFilter(value); setPage(0) }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title serif">Resumes</h1>
          <p className="muted">Your original resumes and every version tailored from them.</p>
        </div>
      </header>

      <UploadDropzone compact={resumes.length > 0} onUploaded={() => { changeFilter('all'); setQuery('') }} />

      {status === 'error' && (
        <div className="alert alert-error list-error" role="alert">
          <CircleAlert size={17} />
          <span>{error}</span>
          <button type="button" className="btn btn-sm btn-outline" onClick={() => refresh()}><RotateCw size={14} /> Retry</button>
        </div>
      )}

      {status === 'loading' && (
        <ul className="resume-list">
          {[0, 1, 2].map((i) => <li key={i} className="skeleton" style={{ height: 68 }} />)}
        </ul>
      )}

      {status === 'ready' && resumes.length > 0 && (
        <>
          <div className="list-toolbar">
            <div className="tabs" role="tablist">
              {FILTERS.map((f) => (
                <button
                  key={f.value} type="button" role="tab" aria-selected={filter === f.value}
                  className={`tab ${filter === f.value ? 'active' : ''}`} onClick={() => changeFilter(f.value)}
                >
                  {f.label} <span className="tab-count">{counts[f.value]}</span>
                </button>
              ))}
            </div>
            <div className="search">
              <Search size={16} className="faint" />
              <input
                type="search" placeholder="Search resumes" aria-label="Search resumes"
                value={query} onChange={(e) => { setQuery(e.target.value); setPage(0) }}
              />
            </div>
          </div>

          {visible.length === 0 ? (
            <EmptyState icon={FileText} title={query ? 'No matches' : 'Nothing here yet'}>
              {query
                ? `No resume name contains "${query}".`
                : filter === RESUME_TYPES.AI_GENERATED
                  ? 'Resumes you tailor to a job description will appear here.'
                  : 'Upload a resume to get started.'}
            </EmptyState>
          ) : (
            <ul className="resume-list">
              {visible.map((r) => (
                <ResumeRow
                  key={r.id}
                  resume={r}
                  highlighted={r.id === highlightId}
                  onDelete={setPendingDelete}
                  ref={(el) => { if (el) rowRefs.current.set(r.id, el); else rowRefs.current.delete(r.id) }}
                />
              ))}
            </ul>
          )}

          {pageCount > 1 && (
            <div className="pager">
              <button type="button" className="icon-btn" aria-label="Previous page" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>
                <ChevronLeft size={18} />
              </button>
              <span className="muted">Page {currentPage + 1} of {pageCount}</span>
              <button type="button" className="icon-btn" aria-label="Next page" disabled={currentPage >= pageCount - 1} onClick={() => setPage(currentPage + 1)}>
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete resume?"
        message={pendingDelete ? `"${fileNameFromKey(pendingDelete.key)}" will be removed from your resumes. This can't be undone.` : ''}
        confirmLabel="Delete"
        danger
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
