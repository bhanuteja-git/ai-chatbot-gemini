
import React from 'react'
import { Message } from '../types'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import clsx from 'clsx'

const Avatar: React.FC<{ role: 'user' | 'assistant' }> = ({ role }) => (
  <div className={clsx('h-8 w-8 rounded-full flex items-center justify-center text-white text-sm font-semibold',
    role === 'user' ? 'bg-slate-700' : 'bg-blue-600')}>
    {role === 'user' ? 'U' : 'AI'}
  </div>
)

function time(ts: number) {
  const d = new Date(ts)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const MessageItem: React.FC<{
  msg: Message
  onRetry?: () => void
}> = ({ msg, onRetry }) => {
  return (
    <div className={clsx('flex gap-3', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
      {msg.role === 'assistant' && <Avatar role="assistant" />}
      <div className={clsx('max-w-[80%] rounded-2xl px-4 py-3 text-sm shadow-sm',
        msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-white border rounded-tl-sm')}>
        <div className="prose prose-sm max-w-none dark:prose-invert">
          {msg.role === 'assistant'
            ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
            : <div className="whitespace-pre-wrap">{msg.content}</div>}
        </div>
        <div className={clsx('mt-2 text-[10px]', msg.role === 'user' ? 'text-blue-100' : 'text-slate-400 flex items-center gap-2')}>
          <span>{time(msg.createdAt)}</span>
          {msg.status === 'pending' && <span className="animate-pulse">· typing…</span>}
          {msg.status === 'error' && (
            <button className="text-red-600 underline" onClick={onRetry}>Retry</button>
          )}
        </div>
      </div>
      {msg.role === 'user' && <Avatar role="user" />}
    </div>
  )
}

export default MessageItem
