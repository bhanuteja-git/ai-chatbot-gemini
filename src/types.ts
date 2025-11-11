
export type Role = 'user' | 'assistant'

export type MessageStatus = 'sent' | 'pending' | 'error'

export interface Message {
  id: string
  role: Role
  content: string
  createdAt: number
  status: MessageStatus
}

export interface ChatSession {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  messages: Message[]
}

export interface ChatState {
  sessions: ChatSession[]
  activeId: string | null
  isLoading: boolean
  error: string | null
}
