
import React, { useState } from 'react'
import { useChat } from '../context/ChatContext'
import { ChatSession } from '../types'
import clsx from 'clsx'

function formatDate(ms: number) {
  const d = new Date(ms)
  return d.toLocaleString()
}

const SessionItem: React.FC<{
  s: ChatSession
  active: boolean
  onClick: () => void
  onRename: (title: string) => void
  onDelete: () => void
  onDownload: () => void
}> = ({ s, active, onClick, onRename, onDelete, onDownload }) => {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(s.title)

  const commit = () => {
    const t = title.trim() || s.title
    onRename(t)
    setEditing(false)
  }

  return (
    <div className={clsx('group rounded-xl border p-3 mb-2 cursor-pointer bg-white hover:shadow-sm', active && 'border-blue-500 ring-1 ring-blue-500')} onClick={onClick}>
      {editing ? (
        <input
          className="w-full rounded-md border px-2 py-1 text-sm"
          value={title}
          onChange={e => setTitle(e.target.value)}
          onBlur={commit}
          onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') { setEditing(false); setTitle(s.title) } }}
          autoFocus
        />
      ) : (
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <div className="truncate font-medium">{s.title}</div>
            <div className="text-xs text-slate-500 truncate">Updated {formatDate(s.updatedAt)}</div>
          </div>
          <div className="ml-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              className="text-xs px-2 py-1 rounded-md border hover:bg-slate-50"
              onClick={(e) => { e.stopPropagation(); setEditing(true) }}>
              Rename
            </button>
            <button
              className="text-xs px-2 py-1 rounded-md border hover:bg-slate-50"
              onClick={(e) => { e.stopPropagation(); onDownload() }}>
              JSON
            </button>
            <button
              className="text-xs px-2 py-1 rounded-md border hover:bg-red-50 text-red-600"
              onClick={(e) => { e.stopPropagation(); onDelete() }}>
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

const Sidebar: React.FC<{ onCloseMobile?: () => void }> = ({ onCloseMobile }) => {
  const { sessions, activeId, createSession, setActive, renameSession, deleteSession, downloadSession } = useChat()
  const sorted = [...sessions].sort((a, b) => b.updatedAt - a.updatedAt)

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between p-3">
        <h2 className="font-semibold">Sessions</h2>
        <button
          className="text-sm px-3 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          onClick={() => { createSession(); onCloseMobile?.() }}
        >New</button>
      </div>
      <div className="px-3 pb-3 overflow-y-auto">
        {sorted.map(s => (
          <SessionItem
            key={s.id}
            s={s}
            active={s.id === activeId}
            onClick={() => { setActive(s.id); onCloseMobile?.() }}
            onRename={(title) => renameSession(s.id, title)}
            onDelete={() => deleteSession(s.id)}
            onDownload={() => downloadSession(s.id)}
          />
        ))}
        {sorted.length === 0 && (
          <div className="text-sm text-slate-500 p-3">No sessions yet.</div>
        )}
      </div>
      <div className="mt-auto p-3 text-xs text-slate-500">
        <p>Data is saved locally in your browser.</p>
      </div>
    </div>
  )
}

export default Sidebar
