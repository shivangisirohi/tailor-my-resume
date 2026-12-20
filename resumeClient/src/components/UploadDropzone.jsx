import { useRef, useState } from 'react'
import { CircleAlert, FileUp, LoaderCircle } from 'lucide-react'
import { useResumes } from '../hooks/useResumes.js'
import { useToast } from '../hooks/useToast.js'
import { ACCEPTED_FILE_TYPES, validateResumeFile } from '../services/resumeService.js'
import { formatBytes } from '../utils/format.js'
import { getErrorMessage } from '../utils/errors.js'

const ACCEPT = [...Object.keys(ACCEPTED_FILE_TYPES), ...Object.values(ACCEPTED_FILE_TYPES).flat()].join(',')

export default function UploadDropzone({ compact = false, onUploaded }) {
  const { upload } = useResumes()
  const toast = useToast()
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [job, setJob] = useState(null) // { name, size, progress, stage }
  const [error, setError] = useState('')

  const start = async (file) => {
    const problem = validateResumeFile(file)
    if (problem) {
      setError(problem)
      return
    }
    setError('')
    setJob({ name: file.name, size: file.size, progress: 0, stage: 'Preparing upload…' })
    try {
      const created = await upload(file, {
        onProgress: (p) => setJob((j) => j && { ...j, progress: p, stage: p < 100 ? `Uploading… ${p}%` : 'Saving…' }),
      })
      toast.success(`${file.name} uploaded`)
      onUploaded?.(created)
    } catch (err) {
      setError(getErrorMessage(err, 'Upload failed. Please try again.'))
    } finally {
      setJob(null)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    if (job) return
    const file = e.dataTransfer.files?.[0]
    if (file) start(file)
  }

  return (
    <div className="dropzone-wrap">
      <div
        className={`dropzone ${compact ? 'compact' : ''} ${dragging ? 'dragging' : ''} ${job ? 'busy' : ''}`}
        onDragOver={(e) => { e.preventDefault(); if (!job) setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !job && inputRef.current?.click()}
        onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !job) { e.preventDefault(); inputRef.current?.click() } }}
        role="button"
        tabIndex={job ? -1 : 0}
        aria-label="Upload a resume"
        aria-busy={Boolean(job)}
      >
        <input
          ref={inputRef} type="file" accept={ACCEPT} hidden
          onChange={(e) => e.target.files?.[0] && start(e.target.files[0])}
        />
        {job ? (
          <div className="upload-progress">
            <div className="upload-progress-head">
              <LoaderCircle size={18} className="spin" />
              <span className="upload-name">{job.name}</span>
              <span className="faint">{formatBytes(job.size)}</span>
            </div>
            <div className="progress"><div className="progress-bar" style={{ width: `${Math.max(job.progress, 4)}%` }} /></div>
            <span className="faint upload-stage">{job.stage}</span>
          </div>
        ) : (
          <>
            <span className="dropzone-icon"><FileUp size={compact ? 18 : 22} /></span>
            <div className="dropzone-text">
              <strong>{dragging ? 'Drop to upload' : 'Upload your resume'}</strong>
              <span className="muted">Drag a file here or click to browse · PDF, DOC, DOCX up to 5 MB</span>
            </div>
          </>
        )}
      </div>
      {error && (
        <div className="alert alert-error dropzone-error" role="alert">
          <CircleAlert size={16} />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
