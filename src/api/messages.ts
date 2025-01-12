import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { BackendMessage, SimpleMessage } from '@models/messages'
import { convertBackendMessageToSimpleMessageArray } from '@helpers/messages'

const API_BASE_URL = getAPIBaseURL()

export const getConversationHistory = async (conversation_id: number): Promise<SimpleMessage[]> => {
  try {
    const response = await axios.get<BackendMessage[]>(
      `${API_BASE_URL}/messages/${conversation_id}`
    )
    const messages = response?.data || []

    // sort the messages by created_at - with the earliest message first
    // same as using the id - since the id is serial
    messages.sort((a, b) => a.id - b.id)

    const simpleMessages = convertBackendMessageToSimpleMessageArray(messages)
    return simpleMessages
  } catch (error) {
    console.error('Error fetching conversation history:', error)
    throw error
  }
}
