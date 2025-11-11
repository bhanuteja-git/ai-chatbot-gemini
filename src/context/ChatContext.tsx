
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { nanoid } from 'nanoid'
import { ChatSession, ChatState, Message } from '../types'
import { loadActiveId, loadSessions, saveActiveId, saveSessions } from '../utils/storage'
import { callGemini } from '../api/gemini'

interface ChatContextValue extends ChatState {
  createSession: () => void
  deleteSession: (id: string) => void
  renameSession: (id: string, title: string) => void
  setActive: (id: string) => void
  sendMessage: (content: string) => Promise<void>
  retryMessage: (messageId: string) => Promise<void>
  downloadSession: (id: string) => void
}

const ChatContext = createContext<ChatContextValue | null>(null)

export const useChat = () => {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used within ChatProvider')
  return ctx
}

function makeDefaultTitle(existing: ChatSession[]): string {
  const base = 'New Chat'
  let i = 1
  const set = new Set(existing.map(s => s.title))
  while (set.has(f`${base} ${i}`)) i++
  return f`${base} ${i}`
}

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessions, setSessions] = useState<ChatSession[]>(() => loadSessions())
  const [activeId, setActiveId] = useState<string | null>(() => loadActiveId())
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Create first session if none
  useEffect(() => {
    if (sessions.length === 0) {
      const s: ChatSession = {
        id: nanoid(),
        title: 'New Chat 1',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messages: []
      }
      setSessions([s])
      setActiveId(s.id)
    }
  }, [])

  // Persist
  useEffect(() => { saveSessions(sessions) }, [sessions])
  useEffect(() => { saveActiveId(activeId) }, [activeId])

  const active = useMemo(
    () => sessions.find(s => s.id === activeId) ?? sessions[0],
    [sessions, activeId]
  )

  const createSession = () => {
    const title = (() => {
      const base = 'New Chat'
      let i = 1
      const set = new Set(sessions.map(s => s.title))
      while (set.has(`${base} ${i}`)) i++
      return `${base} ${i}`
    })()

    const s: ChatSession = {
      id: nanoid(),
      title,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: []
    }
    setSessions(prev => [s, ...prev])
    setActiveId(s.id)
  }

  const deleteSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id))
    if (activeId === id) {
      const remaining = sessions.filter(s => s.id !== id)
      setActiveId(remaining[0]?.id ?? null)
    }
  }

  const renameSession = (id: string, title: string) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, title, updatedAt: Date.now() } : s))
  }

  const setActive = (id: string) => setActiveId(id)

  const addMessage = (sessionId: string, msg: Message) => {
    setSessions(prev => prev.map(s => {
      if (s.id !== sessionId) return s
      return { ...s, messages: [...s.messages, msg], updatedAt: Date.now() }
    }))
  }

  const updateMessage = (sessionId: string, msgId: string, patch: Partial<Message>) => {
    setSessions(prev => prev.map(s => {
      if (s.id !== sessionId) return s
      return {
        ...s,
        messages: s.messages.map(m => m.id === msgId ? { ...m, ...patch } : m),
        updatedAt: Date.now()
      }
    }))
  }

  const sendMessage = async (content: string) => {
    if (!active) return
    const trimmed = content.trim()
    if (!trimmed) return
    setError(null)
    setIsLoading(true)

    const userMsg: Message = {
      id: nanoid(),
      role: 'user',
      content: trimmed,
      createdAt: Date.now(),
      status: 'sent'
    }
    addMessage(active.id, userMsg)

    const assistantMsg: Message = {
      id: nanoid(),
      role: 'assistant',
      content: '',
      createdAt: Date.now(),
      status: 'pending'
    }
    addMessage(active.id, assistantMsg)

    try {
      const fullHistory = (sessions.find(s => s.id === active.id) ?? active).messages.concat([userMsg])
      const text = await callGemini(fullHistory)
      updateMessage(active.id, assistantMsg.id, { content: text, status: 'sent', createdAt: Date.now() })
    } catch (e: any) {
      setError(e?.message ?? 'Unknown error')
      updateMessage(active.id, assistantMsg.id, { content: '⚠️ Failed to fetch response. Try again.', status: 'error' })
    } finally {
      setIsLoading(false)
    }
  }

  const retryMessage = async (messageId: string) => {
    if (!active) return
    setError(null)
    setIsLoading(true)

    try {
      const session = sessions.find(s => s.id === active.id)!
      const idx = session.messages.findIndex(m => m.id === messageId)
      if (idx === -1) throw new Error('Message not found')

      const history = session.messages.slice(0, idx) // prior history up to the pending/error assistant message
      const text = await callGemini(history)
      updateMessage(active.id, messageId, { content: text, status: 'sent', createdAt: Date.now() })
    } catch (e: any) {
      setError(e?.message ?? 'Unknown error')
    } finally {
      setIsLoading(false)
    }
  }

  const downloadSession = (id: string) => {
    const s = sessions.find(x => x.id === id)
    if (!s) return
    const exportObj = {
      meta: {
        id: s.id,
        title: s.title,
        createdAt: new Date(s.createdAt).toISOString(),
        updatedAt: new Date(s.updatedAt).toISOString(),
        exportedAt: new Date().toISOString()
      },
      messages: s.messages.map(m => ({
        id: m.id,
        role: m.role,
        content: m.content,
        timestamp: new Date(m.createdAt).toISOString(),
        status: m.status
      }))
    }
    const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${s.title.replace(/\s+/g,'_')}-${s.id}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const value = {
    sessions,
    activeId: active?.id ?? null,
    isLoading,
    error,
    createSession,
    deleteSession,
    renameSession,
    setActive,
    sendMessage,
    retryMessage,
    downloadSession
  }

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}
