export const NEW_CONVERSATION_ID = 'new'
export type ConversationId = number | typeof NEW_CONVERSATION_ID
export type NumericConversationId = number

export interface Conversation {
  id: string
  sender_id: number
  name: string
  updated_at: string
}

export interface ConversationGroup {
  name: string
  conversations: Conversation[]
}

export type ConversationGroups = Record<number, ConversationGroup>
