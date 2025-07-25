import { privateClient, ApiError } from './client'
import { GPT_4O_MODEL } from '@constants/models.constants'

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

export const addBaseMessage = async (userId: number, conversationId: number, content: string) => {
  try {
    const request: AddBaseMessageRequest = {
      sender_id: userId,
      conversation_id: conversationId,
      user_message: content,
      model_id: GPT_4O_MODEL
    }

    const response = await privateClient.post('/llm/get-response', request)
    return response.data as AddBaseMessageResponse
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error adding message:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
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
  caseId: number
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

    const response = await privateClient.post('/llm/case/get-response', request)
    return response.data as AddCaseMessageResponse
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error adding message:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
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
