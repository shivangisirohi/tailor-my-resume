import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowUp, BookOpenText, CircleAlert, FileText, LoaderCircle, MessageSquare, RotateCw, Sparkles, Trash2,
} from 'lucide-react'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import EmptyState from '../components/EmptyState.jsx'
import MemoryDialog from '../components/MemoryDialog.jsx'
import MessageText from '../components/MessageText.jsx'
import ResumeCard from '../components/ResumeCard.jsx'
import ResumePicker from '../components/ResumePicker.jsx'
import { useChats } from '../hooks/useChats.js'
import { useResumes } from '../hooks/useResumes.js'
import { useToast } from '../hooks/useToast.js'
import { isTailorable } from '../services/resumeService.js'
import { PATHS, resumeViewPath } from '../routes/paths.js'
import { fileNameFromKey } from '../utils/format.js'
import { getErrorMessage } from '../utils/errors.js'
import { isSendKey } from '../utils/keyboard.js'

// After a page refresh the server may still be writing a reply; keep checking for this long.
const REPLY_WINDOW_MS = 4 * 60 * 1000
const POLL_MS = 4000

const isWaiting = (chat) => {
  const last = chat?.messages.at(-1)
  return last?.messageSource === 'USER' && Date.now() - new Date(last.createdAt).getTime() < REPLY_WINDOW_MS
}

// A fresh component per chat, so drafts and dialogs never carry over.
export default function Chat() {
  const { chatId } = useParams()
  return <ChatView key={chatId} id={Number(chatId)} />
}

function ChatView({ id }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { threads, turns, load, send, clearTurn, failTurn, remove } = useChats()
  const { resumes, refresh: refreshResumes } = useResumes()
  const chat = threads[id]
  const turn = turns[id]
  const sending = Boolean(turn && !turn.error)

  const [loadError, setLoadError] = useState(null) // { missing, message }
  const [reloadKey, setReloadKey] = useState(0)
  const [waiting, setWaiting] = useState(false)
  const [draft, setDraft] = useState('')
  const [pickedId, setPickedId] = useState(null)
  const [memoryOpen, setMemoryOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const endRef = useRef(null)
  const textRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    let timer
    let pending = null // the message whose reply we are polling for
    const run = () => load(id).then(
      (data) => {
        if (cancelled) return
        setLoadError(null)
        const still = isWaiting(data)
        const last = data.messages.at(-1)
        if (pending && !still) {
          // The server removes a message it couldn't answer; offer it again instead of losing it.
          if (!data.messages.some((m) => m.id === pending.id)) failTurn(id, pending.message)
          else if (last.generatedResumeId) refreshResumes({ silent: true })
        }
        pending = still ? last : null
        setWaiting(still)
        if (still) timer = setTimeout(run, POLL_MS)
      },
      (err) => {
        if (cancelled) return
        setLoadError({
          missing: err.response?.status === 404 || !Number.isFinite(id),
          message: getErrorMessage(err, "Couldn't open this chat."),
        })
      },
    )
    run()
    return () => { cancelled = true; clearTimeout(timer) }
  }, [id, load, failTurn, refreshResumes, reloadKey])

  const busy = sending || waiting
  const count = chat?.messages.length ?? 0
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [count, turn, waiting])

  const bases = useMemo(() => resumes.filter(isTailorable), [resumes])
  const base = resumes.find((r) => r.id === chat?.resumeId)
  const needsBase = chat && !chat.resumeId
  const chosenBase = needsBase ? (bases.some((r) => r.id === pickedId) ? pickedId : bases[0]?.id ?? null) : null
  const canSend = Boolean(draft.trim()) && chat && !busy && (!needsBase || chosenBase)

  const grow = (el) => {
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`
  }

  const submit = (e) => {
    e?.preventDefault()
    if (!canSend) return
    send(id, draft.trim(), chosenBase ?? undefined)
    setDraft('')
    textRef.current.style.height = 'auto'
  }

  const editFailed = () => {
    setDraft(turn.text)
    clearTurn(id)
    requestAnimationFrame(() => { grow(textRef.current); textRef.current.focus() })
  }

  const confirmDelete = async () => {
    setDeleting(true)
    try {
      await remove(id)
      toast.success('Chat deleted')
      navigate(PATHS.HOME, { replace: true })
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't delete that chat."))
      setDeleting(false)
    }
  }

  if (loadError && (loadError.missing || !chat)) {
    return (
      <div className="page">
        <EmptyState
          icon={MessageSquare}
          title={loadError.missing ? 'Chat not found' : "Couldn't open this chat"}
          action={loadError.missing
            ? <Link to={PATHS.HOME} className="btn btn-dark btn-sm">Start a new one</Link>
            : <button type="button" className="btn btn-outline btn-sm" onClick={() => { setLoadError(null); setReloadKey((k) => k + 1) }}><RotateCw size={14} /> Try again</button>}
        >
          {loadError.missing ? 'It may have been deleted, or it belongs to another account.' : loadError.message}
        </EmptyState>
      </div>
    )
  }

  // While a message is in flight, a refreshed chat may already contain it; don't show it twice.
  const last = chat?.messages.at(-1)
  const turnIsSaved = turn && last?.messageSource === 'USER' && last.message === turn.text

  return (
    <div className="chat">
      <header className="viewer-bar">
        <div className="viewer-title">
          <h1 title={chat?.chatName}>{chat?.chatName ?? 'Opening chat…'}</h1>
          {base && (
            <Link to={resumeViewPath(base.id)} className="chat-base faint">
              <FileText size={12} /> Based on {fileNameFromKey(base.key)}
            </Link>
          )}
        </div>
        <div className="viewer-actions">
          <button
            type="button" className="btn btn-outline btn-sm" onClick={() => setMemoryOpen(true)}
            disabled={!chat?.contextSummary} title="What the AI remembers about this chat"
          >
            <BookOpenText size={15} /> <span className="hide-sm">Summary</span>
          </button>
          <button type="button" className="icon-btn danger" aria-label="Delete chat" title="Delete" disabled={!chat || busy} onClick={() => setConfirmOpen(true)}>
            <Trash2 size={16} />
          </button>
        </div>
      </header>

      <div className="chat-scroll">
        <div className="chat-thread" aria-live="polite">
          {!chat && <div className="skeleton" style={{ height: 90 }} />}
          {chat?.messages.map((m) => (
            m.messageSource === 'USER'
              ? <div key={m.id} className="message-user">{m.message}</div>
              : (
                <div key={m.id} className="message-ai">
                  <Sparkles size={18} className="message-mark" aria-hidden="true" />
                  <div className="message-body">
                    <MessageText text={m.message ?? ''} />
                    {m.generatedResumeId && <ResumeCard resumeId={m.generatedResumeId} />}
                  </div>
                </div>
              )
          ))}
          {turn && !turnIsSaved && <div className="message-user">{turn.text}</div>}
          {busy && <Thinking />}
          {turn?.error && (
            <div className="alert alert-error list-error" role="alert">
              <CircleAlert size={17} />
              <span>{turn.error}</span>
              <button type="button" className="btn btn-sm btn-outline" onClick={editFailed}>Edit</button>
              <button type="button" className="btn btn-sm btn-outline" onClick={() => send(id, turn.text, chosenBase ?? undefined)}><RotateCw size={14} /> Retry</button>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      <div className="chat-dock">
        <form className="composer" onSubmit={submit}>
          <label htmlFor="message" className="sr-only">Message</label>
          <textarea
            id="message" ref={textRef} rows={1} value={draft} maxLength={20000} autoFocus
            placeholder={count ? 'Ask for a change or a new version…' : 'Paste a job description…'}
            onChange={(e) => { setDraft(e.target.value); grow(e.target) }}
            onKeyDown={(e) => { if (isSendKey(e)) { e.preventDefault(); submit() } }}
          />
          <div className="composer-bar">
            {needsBase && <ResumePicker resumes={bases} value={chosenBase} onChange={setPickedId} up />}
            {needsBase && <span className="composer-hint faint">The original was deleted. Choose another.</span>}
            <span className="composer-spacer" />
            <button type="submit" className="send-btn" disabled={!canSend} aria-label="Send" title="Send">
              {busy ? <LoaderCircle size={18} className="spin" /> : <ArrowUp size={18} />}
            </button>
          </div>
        </form>
        <p className="chat-note faint">AI can make mistakes. Check every resume before you send it.</p>
      </div>

      <MemoryDialog open={memoryOpen} summary={chat?.contextSummary ?? ''} onClose={() => setMemoryOpen(false)} />
      <ConfirmDialog
        open={confirmOpen}
        title="Delete chat?"
        message="The conversation and its summary will be removed. Resumes it created stay in your resumes."
        confirmLabel="Delete"
        danger
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}

function Thinking() {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const started = Date.now()
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="message-ai" role="status">
      <Sparkles size={18} className="message-mark pulse" aria-hidden="true" />
      <span className="muted">{seconds < 8 ? 'Thinking…' : 'Still working. New resumes can take a minute or two…'}</span>
    </div>
  )
}
