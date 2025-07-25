import { privateClient, ApiError } from './client'
import { BackendMessage, SimpleMessage } from '@models/messages'
import { convertBackendMessageToSimpleMessageArray } from '@helpers/messages'

export const getConversationHistory = async (conversation_id: number): Promise<SimpleMessage[]> => {
  try {
    const response = await privateClient.get<BackendMessage[]>(`/messages/${conversation_id}`)
    const messages = response?.data || []

    // sort the messages by created_at - with the earliest message first
    // same as using the id - since the id is serial
    messages.sort((a, b) => a.id - b.id)

    const simpleMessages = convertBackendMessageToSimpleMessageArray(messages)
    return simpleMessages
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error fetching conversation history:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    return []
  }
}
