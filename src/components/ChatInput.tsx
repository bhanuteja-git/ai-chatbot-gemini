
import React, { useState } from 'react'

const ChatInput: React.FC<{
  onSend: (text: string) => void
  disabled?: boolean
}> = ({ onSend, disabled }) => {
  const [value, setValue] = useState('')

  const submit = () => {
    const v = value.trim()
    if (!v) return
    onSend(v)
    setValue('')
  }

  return (
    <div className="border-t bg-white p-3">
      <div className="flex items-end gap-2">
        <textarea
          className="flex-1 min-h-[44px] max-h-40 rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Type a message… (Enter to send, Shift+Enter for newline)"
          value={value}
          disabled={disabled}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              submit()
            }
          }}
        />
        <button
          className="h-10 shrink-0 px-4 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          onClick={submit}
          disabled={disabled}
        >
          Send
        </button>
      </div>
    </div>
  )
}

export default ChatInput
