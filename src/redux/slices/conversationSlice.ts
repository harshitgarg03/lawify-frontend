import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface ConversationMessage {
  id: string
  content: string
  speaker: 'user' | 'agent'
  timestamp: number
  sessionId: string
}

interface ConversationState {
  currentSessionId: string | null
  messages: ConversationMessage[]
  isRecording: boolean
  sessionStartTime: number | null
}

const initialState: ConversationState = {
  currentSessionId: null,
  messages: [],
  isRecording: false,
  sessionStartTime: null
}

const conversationSlice = createSlice({
  name: 'conversation',
  initialState,
  reducers: {
    startSession: (state, action: PayloadAction<string>) => {
      state.currentSessionId = action.payload
      state.isRecording = true
      state.sessionStartTime = Date.now()
    },
    endSession: (state) => {
      state.currentSessionId = null
      state.isRecording = false
      state.sessionStartTime = null
    },
    addFinalMessage: (state, action: PayloadAction<Omit<ConversationMessage, 'id'>>) => {
      const message: ConversationMessage = {
        ...action.payload,
        id: `${action.payload.sessionId}-${Date.now()}-${Math.random()}`
      }
      state.messages.push(message)
    },
    clearMessages: (state) => {
      state.messages = []
    },
    clearSessionMessages: (state, action: PayloadAction<string>) => {
      state.messages = state.messages.filter((msg) => msg.sessionId !== action.payload)
    }
  }
})

export const { startSession, endSession, addFinalMessage, clearMessages, clearSessionMessages } =
  conversationSlice.actions

// Selectors
export const selectCurrentSession = (state: { conversation: ConversationState }) =>
  state.conversation.currentSessionId

export const selectMessages = (state: { conversation: ConversationState }) =>
  state.conversation.messages

export const selectSessionMessages =
  (sessionId: string) => (state: { conversation: ConversationState }) =>
    state.conversation.messages.filter((msg) => msg.sessionId === sessionId)

export const selectIsRecording = (state: { conversation: ConversationState }) =>
  state.conversation.isRecording

export const selectSessionStartTime = (state: { conversation: ConversationState }) =>
  state.conversation.sessionStartTime

export default conversationSlice.reducer
