import { useContext } from 'react'
import { ResumesContext } from '../context/contexts.js'

export function useResumes() {
  const ctx = useContext(ResumesContext)
  if (!ctx) throw new Error('useResumes must be used inside <ResumesProvider>')
  return ctx
}
