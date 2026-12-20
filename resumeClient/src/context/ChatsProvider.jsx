import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChatsContext } from './contexts.js'
import { chatService } from '../services/chatService.js'
import { useAuth } from '../hooks/useAuth.js'
import { useResumes } from '../hooks/useResumes.js'
import { getErrorMessage } from '../utils/errors.js'

// Remount the store whenever the signed-in user changes, like ResumesProvider.
export function ChatsProvider({ children }) {
  const { user } = useAuth()
  return (
    <ChatsStore key={user?.id ?? 'signed-out'} enabled={Boolean(user)}>
      {children}
    </ChatsStore>
  )
}

const toListItem = ({ id, chatName, resumeId, createdAt, updatedAt }) => ({ id, chatName, resumeId, createdAt, updatedAt })

// Lives above the router, so a reply keeps loading while the user visits other pages.
function ChatsStore({ enabled, children }) {
  const { refresh: refreshResumes } = useResumes()
  const [chats, setChats] = useState([])
  const [status, setStatus] = useState(enabled ? 'loading' : 'idle') // idle | loading | ready | error
  const [threads, setThreads] = useState({}) // chatId -> chat with messages
  const [turns, setTurns] = useState({}) // chatId -> { text, error } while a message is being sent

  useEffect(() => {
    if (!enabled) return undefined
    let cancelled = false
    chatService.getAll().then(
      (list) => { if (!cancelled) { setChats(list); setStatus('ready') } },
      () => { if (!cancelled) setStatus('error') },
    )
    return () => { cancelled = true }
  }, [enabled])

  const storeThread = useCallback((chat) => {
    setThreads((all) => ({ ...all, [chat.id]: chat }))
    setChats((list) => [toListItem(chat), ...list.filter((c) => c.id !== chat.id)]
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)))
  }, [])

  const load = useCallback(async (id) => {
    const chat = await chatService.get(id)
    storeThread(chat)
    return chat
  }, [storeThread])

  const clearTurn = useCallback((id) => setTurns((all) => {
    const next = { ...all }
    delete next[id]
    return next
  }), [])

  /** For a message whose reply failed while the page was being refreshed. */
  const failTurn = useCallback((id, text) => setTurns((all) => ({
    ...all,
    [id]: { text, error: "The AI couldn't answer that message. Please try again." },
  })), [])

  const send = useCallback(async (chatId, text, resumeId) => {
    setTurns((all) => ({ ...all, [chatId]: { text, error: null } }))
    try {
      const reply = await chatService.send({ chatId, resumeId, text })
      if (reply.generatedResumeId) refreshResumes({ silent: true })
      try {
        await load(chatId)
      } catch {
        // The reply did arrive: show it even if reloading the chat failed.
        setThreads((all) => all[chatId] && ({
          ...all,
          [chatId]: {
            ...all[chatId],
            messages: [...all[chatId].messages, { id: `sent-${reply.id}`, messageSource: 'USER', message: text }, reply],
          },
        }))
      }
      clearTurn(chatId)
    } catch (err) {
      setTurns((all) => ({
        ...all,
        [chatId]: { text, error: getErrorMessage(err, "That message didn't go through. Please try again.") },
      }))
    }
  }, [load, clearTurn, refreshResumes])

  /** Creates the chat first, so the page can open right away while the AI is working. */
  const start = useCallback(async (resumeId, text) => {
    const chat = await chatService.create({ resumeId, title: text })
    storeThread(chat)
    send(chat.id, text)
    return chat
  }, [storeThread, send])

  const remove = useCallback(async (id) => {
    await chatService.remove(id)
    setChats((list) => list.filter((c) => c.id !== id))
  }, [])

  const value = useMemo(
    () => ({ chats, status, threads, turns, load, start, send, clearTurn, failTurn, remove }),
    [chats, status, threads, turns, load, start, send, clearTurn, failTurn, remove],
  )

  return <ChatsContext.Provider value={value}>{children}</ChatsContext.Provider>
}
