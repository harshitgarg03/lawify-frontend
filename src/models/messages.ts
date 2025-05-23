import { NumericConversationId } from './conversations'

export interface MessageContextState {
  messages: SimpleMessage[]
  setMessages: (messages: SimpleMessage[]) => void
  clearMessages: () => void
  addMessage: (message: string) => void
  isLoadingAnswer: boolean
  conversationId: NumericConversationId
  setConversationId: (id: NumericConversationId) => void
  markFeedbackReceived: (messageId: number) => void
}

export interface SimpleMessage {
  role: 'system' | 'assistant' | 'user'
  content: string
  doc_content?: string
  id?: number
  feedback_given?: boolean
}

export interface BackendMessage {
  id: number
  content: string
  case_content?: string
  conversation_id: number
  created_at: string
  updated_at: string
  is_user_message: boolean
  sender_id: number
  feedback_given: boolean
}
