import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { GPT_4O_MODEL } from '@constants/models.constants'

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

export const addBaseMessage = async (userId: number, conversationId: number, content: string) => {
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
