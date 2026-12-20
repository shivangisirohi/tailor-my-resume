import { useCallback, useEffect, useMemo, useState } from 'react'
import { ResumesContext } from './contexts.js'
import { resumeService } from '../services/resumeService.js'
import { useAuth } from '../hooks/useAuth.js'
import { getErrorMessage } from '../utils/errors.js'

// Remount the store whenever the signed-in user changes, so one account's
// resumes never show up for another.
export function ResumesProvider({ children }) {
  const { user } = useAuth()
  return (
    <ResumesStore key={user?.id ?? 'signed-out'} enabled={Boolean(user)}>
      {children}
    </ResumesStore>
  )
}

// Shared resume list: the sidebar, home page and resumes page all read from here.
function ResumesStore({ enabled, children }) {
  const [resumes, setResumes] = useState([])
  const [status, setStatus] = useState(enabled ? 'loading' : 'idle') // idle | loading | ready | error
  const [error, setError] = useState(null)

  const [reloadKey, setReloadKey] = useState(0)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    if (!enabled) return undefined
    let cancelled = false
    resumeService.getAll().then(
      (list) => {
        if (cancelled) return
        setResumes(list)
        setError(null)
        setStatus('ready')
        setRefreshing(false)
      },
      (err) => {
        if (cancelled) return
        setError(getErrorMessage(err, "Couldn't load your resumes."))
        setStatus('error')
        setRefreshing(false)
      },
    )
    return () => { cancelled = true }
  }, [enabled, reloadKey])

  // silent: reload in the background without showing the loading placeholders.
  const refresh = useCallback(({ silent = false } = {}) => {
    if (!silent) setStatus('loading')
    setRefreshing(true)
    setReloadKey((k) => k + 1)
  }, [])

  const upload = useCallback(async (file, options) => {
    const created = await resumeService.upload(file, options)
    setResumes((list) => [created, ...list])
    return created
  }, [])

  const remove = useCallback(async (id) => {
    await resumeService.remove(id)
    setResumes((list) => list.filter((r) => r.id !== id))
  }, [])

  const value = useMemo(
    () => ({ resumes, status, refreshing, error, refresh, upload, remove }),
    [resumes, status, refreshing, error, refresh, upload, remove],
  )

  return <ResumesContext.Provider value={value}>{children}</ResumesContext.Provider>
}
