
import React, { useEffect, useRef } from 'react'
import { Message } from '../types'
import MessageItem from './MessageItem'

const MessageList: React.FC<{
  messages: Message[]
  onRetry: (id: string) => void
}> = ({ messages, onRetry }) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length])

  return (
    <div ref={ref} className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map(m => (
        <MessageItem key={m.id} msg={m} onRetry={() => onRetry(m.id)} />
      ))}
      {messages.length === 0 && (
        <div className="h-full w-full flex items-center justify-center text-slate-400">
          Start the conversation…
        </div>
      )}
    </div>
  )
}

export default MessageList
