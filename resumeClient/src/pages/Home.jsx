import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowUp, FileText, LoaderCircle, Sparkles } from 'lucide-react'
import ResumePicker from '../components/ResumePicker.jsx'
import UploadDropzone from '../components/UploadDropzone.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useResumes } from '../hooks/useResumes.js'
import { useChats } from '../hooks/useChats.js'
import { useToast } from '../hooks/useToast.js'
import { isTailorable } from '../services/resumeService.js'
import { PATHS, chatPath, resumeViewPath } from '../routes/paths.js'
import { displayNameFromEmail, fileNameFromKey, formatRelative, greeting } from '../utils/format.js'
import { getErrorMessage } from '../utils/errors.js'
import { isSendKey } from '../utils/keyboard.js'

const EXAMPLES = [
  'Senior Frontend Engineer — React, TypeScript, design systems',
  'Product Manager for a B2B SaaS analytics platform',
  'Data Analyst with SQL, Python and dashboarding experience',
]

export default function Home() {
  const { user } = useAuth()
  const { resumes, status } = useResumes()
  const { start } = useChats()
  const toast = useToast()
  const navigate = useNavigate()
  const originals = useMemo(() => resumes.filter(isTailorable), [resumes])
  const [starting, setStarting] = useState(false)
  const [jobDescription, setJobDescription] = useState('')
  const [chosenId, setChosenId] = useState(null)
  const textRef = useRef(null)

  // Default to the newest original resume unless the user picked one.
  const baseId = originals.some((r) => r.id === chosenId) ? chosenId : originals[0]?.id ?? null

  const autoGrow = (el) => {
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 320)}px`
  }

  const hasResume = originals.length > 0
  const canSend = jobDescription.trim() && baseId && !starting

  const submit = async (e) => {
    e?.preventDefault()
    if (!canSend) return
    setStarting(true)
    try {
      const chat = await start(baseId, jobDescription.trim())
      navigate(chatPath(chat.id))
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't start the chat. Please try again."))
      setStarting(false)
    }
  }

  return (
    <div className="home">
      <div className="home-inner fade-in">
        <h1 className="home-greeting serif">
          <Sparkles size={28} className="home-spark" />
          {greeting()}, {displayNameFromEmail(user?.email)}
        </h1>

        {status === 'loading' ? (
          <div className="skeleton" style={{ height: 132, borderRadius: 20 }} />
        ) : hasResume ? (
          <>
            <form className="composer" onSubmit={submit}>
              <label htmlFor="jd" className="sr-only">Job description</label>
              <textarea
                id="jd" ref={textRef} rows={3} value={jobDescription}
                placeholder="Paste the job description you're applying for…"
                maxLength={20000}
                onChange={(e) => { setJobDescription(e.target.value); autoGrow(e.target) }}
                onKeyDown={(e) => { if (isSendKey(e)) { e.preventDefault(); submit() } }}
              />
              <div className="composer-bar">
                <ResumePicker resumes={originals} value={baseId} onChange={setChosenId} />
                <span className="composer-spacer" />
                <span className="composer-hint faint">Shift + Enter for a new line</span>
                <button type="submit" className="send-btn" disabled={!canSend} aria-label="Tailor my resume" title="Tailor my resume">
                  {starting ? <LoaderCircle size={18} className="spin" /> : <ArrowUp size={18} />}
                </button>
              </div>
            </form>
            <div className="examples">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex} type="button" className="example-chip"
                  onClick={() => { setJobDescription(ex); requestAnimationFrame(() => { textRef.current?.focus(); autoGrow(textRef.current) }) }}
                >
                  {ex}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="home-onboard">
            <p className="muted home-onboard-text">
              {resumes.length > 0
                ? 'Tailoring needs a PDF. Export your resume as a PDF and upload it here to start.'
                : <>Start by uploading the resume you have today. You&apos;ll tailor it to job descriptions from here.</>}
            </p>
            <UploadDropzone />
          </div>
        )}

        {resumes.length > 0 && (
          <div className="home-recent">
            <div className="home-recent-head">
              <span className="faint">Your resumes</span>
              <Link to={PATHS.RESUMES} className="link-subtle">View all</Link>
            </div>
            <div className="home-recent-grid">
              {resumes.slice(0, 3).map((r) => (
                <Link key={r.id} to={resumeViewPath(r.id)} className="mini-card">
                  <FileText size={16} className="faint" />
                  <span className="mini-card-name">{fileNameFromKey(r.key)}</span>
                  <span className="faint mini-card-date">{formatRelative(r.createdAt)}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
