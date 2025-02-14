import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { GPT_4O_MODEL } from '@constants/models.constants'

const API_BASE_URL = getAPIBaseURL()

interface AddBaseMessageRequest {
  sender_id: number
  conversation_id: number
  user_message: string
  model_id: string
}

interface AddBaseMessageResponse {
  llm_response: string
  conversation_id: number
  conversation_name: string
}

export const addBaseMessage = async (userId: number, conversationId: number, content: string) => {
  try {
    const request: AddBaseMessageRequest = {
      sender_id: userId,
      conversation_id: conversationId,
      user_message: content,
      model_id: GPT_4O_MODEL
    }

    const response = await axios.post(`${API_BASE_URL}/llm/get-response`, request)
    return response.data as AddBaseMessageResponse
  } catch (error) {
    console.error('Error adding message:', error)
    return {
      llm_response: '',
      conversation_id: conversationId,
      conversation_name: ''
    }
  }
}

interface AddCaseMessageRequest extends AddBaseMessageRequest {
  case_id: number
}

interface AddCaseMessageResponse extends AddBaseMessageResponse {
  case_content?: string
}

export const addCaseMessage = async (
  userId: number,
  conversationId: number,
  content: string,
  caseId: number
) => {
  try {
    if (!caseId) return { llm_response: '', conversation_id: conversationId, conversation_name: '' }

    const request: AddCaseMessageRequest = {
      sender_id: userId,
      conversation_id: conversationId,
      user_message: content,
      model_id: GPT_4O_MODEL,
      case_id: caseId
    }

    const response = await axios.post(`${API_BASE_URL}/llm/case/get-response`, request)
    return response.data as AddCaseMessageResponse
  } catch (error) {
    console.error('Error adding message:', error)
    return {
      llm_response: '',
      conversation_id: conversationId,
      conversation_name: ''
    }
  }
}

interface AddMessageParams {
  userId: number
  conversationId: number
  content: string
  caseId?: number | null
}

export const addMessage = async ({
  userId,
  conversationId,
  content,
  caseId
}: AddMessageParams): Promise<AddBaseMessageResponse | AddCaseMessageResponse> => {
  if (!caseId) {
    return await addBaseMessage(userId, conversationId, content)
  }
  return await addCaseMessage(userId, conversationId, content, caseId)
}
