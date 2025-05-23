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
  message_id: number
}

export const addBaseMessage = async (
  userId: number,
  conversationId: number,
  content: string,
  accessToken?: string
) => {
  try {
    const request: AddBaseMessageRequest = {
      sender_id: userId,
      conversation_id: conversationId,
      user_message: content,
      model_id: GPT_4O_MODEL
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      accept: 'application/json'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.post(`${API_BASE_URL}/llm/get-response`, request, { headers })
    return response.data as AddBaseMessageResponse
  } catch (error) {
    console.error('Error adding message:', error)
    return {
      llm_response: '',
      conversation_id: conversationId,
      conversation_name: '',
      message_id: 0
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
  caseId: number,
  accessToken?: string
) => {
  try {
    if (!caseId)
      return {
        llm_response: '',
        conversation_id: conversationId,
        conversation_name: '',
        message_id: 0
      }

    const request: AddCaseMessageRequest = {
      sender_id: userId,
      conversation_id: conversationId,
      user_message: content,
      model_id: GPT_4O_MODEL,
      case_id: caseId
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      accept: 'application/json'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.post(`${API_BASE_URL}/llm/case/get-response`, request, { headers })
    return response.data as AddCaseMessageResponse
  } catch (error) {
    console.error('Error adding message:', error)
    return {
      llm_response: '',
      conversation_id: conversationId,
      conversation_name: '',
      message_id: 0
    }
  }
}

interface AddMessageParams {
  userId: number
  conversationId: number
  content: string
  caseId?: number | null
  accessToken?: string
}

export const addMessage = async ({
  userId,
  conversationId,
  content,
  caseId,
  accessToken
}: AddMessageParams): Promise<AddBaseMessageResponse | AddCaseMessageResponse> => {
  if (!caseId) {
    return await addBaseMessage(userId, conversationId, content, accessToken)
  }
  return await addCaseMessage(userId, conversationId, content, caseId, accessToken)
}
