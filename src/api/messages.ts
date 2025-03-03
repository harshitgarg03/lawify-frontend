import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { BackendMessage, SimpleMessage } from '@models/messages'
import { convertBackendMessageToSimpleMessageArray } from '@helpers/messages'

const API_BASE_URL = getAPIBaseURL()

export const getConversationHistory = async (
  conversation_id: number,
  accessToken?: string
): Promise<SimpleMessage[]> => {
  try {
    const headers: Record<string, string> = {
      accept: 'application/json'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.get<BackendMessage[]>(
      `${API_BASE_URL}/messages/${conversation_id}`,
      { headers }
    )
    const messages = response?.data || []

    // sort the messages by created_at - with the earliest message first
    // same as using the id - since the id is serial
    messages.sort((a, b) => a.id - b.id)

    const simpleMessages = convertBackendMessageToSimpleMessageArray(messages)
    return simpleMessages
  } catch (error) {
    console.error('Error fetching conversation history:', error)
    return []
  }
}
