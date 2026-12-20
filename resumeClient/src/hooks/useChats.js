import { useContext } from 'react'
import { ChatsContext } from '../context/contexts.js'

export function useChats() {
  const ctx = useContext(ChatsContext)
  if (!ctx) throw new Error('useChats must be used inside <ChatsProvider>')
  return ctx
}
