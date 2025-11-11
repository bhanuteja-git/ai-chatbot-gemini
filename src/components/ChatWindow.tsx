
import React, { useState } from 'react'
import { useChat } from '../context/ChatContext'
import MessageList from './MessageList'
import ChatInput from './ChatInput'

const ChatWindow: React.FC = () => {
  const { sessions, activeId, isLoading, error, sendMessage, retryMessage, renameSession } = useChat()
  const session = sessions.find(s => s.id === activeId) ?? sessions[0]
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(session?.title ?? '')

  if (!session) return null

  const commitTitle = () => {
    const t = title.trim() || session.title
    renameSession(session.id, t)
    setEditing(false)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b bg-white px-4 py-3">
        {editing ? (
          <input
            className="text-lg font-semibold w-full max-w-md border rounded-md px-2 py-1"
            value={title}
            onChange={e => setTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={e => { if (e.key === 'Enter') commitTitle(); if (e.key === 'Escape') { setEditing(false); setTitle(session.title) } }}
            autoFocus
          />
        ) : (
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-semibold">{session.title}</h1>
            <button className="text-xs px-2 py-1 rounded-md border hover:bg-slate-50" onClick={() => { setEditing(true); setTitle(session.title) }}>
              Rename
            </button>
          </div>
        )}
        <div className="text-sm text-slate-500">{error ? <span className="text-red-600">Error: {error}</span> : (isLoading ? 'AI is typing…' : 'Ready')}</div>
      </div>
      <MessageList messages={session.messages} onRetry={retryMessage} />
      <ChatInput onSend={sendMessage} disabled={isLoading} />
    </div>
  )
}

export default ChatWindow
