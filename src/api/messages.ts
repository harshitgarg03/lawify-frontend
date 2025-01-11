import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { GPT_4O_MODEL } from '@constants/models.constants'
import { BackendMessage, SimpleMessage } from '@models/messages'
import { convertBackendMessageToSimpleMessageArray } from '@helpers/messages'

const API_BASE_URL = getAPIBaseURL()

interface AddMessageRequest {
  sender_id: number
  conversation_id: number
  user_message: string
  model_id: string
}

interface AddMessageResponse {
  llm_response: string
  conversation_id: number
  conversation_name: string
}

export const addMessage = async (userId: number, conversationId: number, content: string) => {
  try {
    const request: AddMessageRequest = {
      sender_id: userId,
      conversation_id: conversationId,
      user_message: content,
      model_id: GPT_4O_MODEL
    }

    const response = await axios.post(`${API_BASE_URL}/llm/get-response`, request)
    return response.data as AddMessageResponse
  } catch (error) {
    console.error('Error adding message:', error)
    throw error
  }
}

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
