import { NumericConversationId } from './conversations'

export interface MessageContextState {
  messages: SimpleMessage[]
  addMessage: (content: string) => Promise<void>
  setMessages: (messages: SimpleMessage[]) => void
  clearMessages: () => void
  isLoadingAnswer: boolean
  conversationId: NumericConversationId
  setConversationId: (id: NumericConversationId) => void
  selectedTemplate: number | null
  setSelectedTemplate: (templateId: number | null) => void
}

export interface SimpleMessage {
  role: 'system' | 'assistant' | 'user'
  content: string
}

export interface BackendMessage {
  id: number
  content: string
  conversation_id: number
  created_at: string
  updated_at: string
  is_user_message: boolean
  sender_id: number
}
