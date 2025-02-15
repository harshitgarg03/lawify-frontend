import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'

const API_BASE_URL = getAPIBaseURL()

interface ProcessDocumentsRequest {
  conversation_id: number
  document_ids: number[]
  question: string
  sender_id: string
}

interface ProcessDocumentsResponse {
  conversation_id: number
  question: string
  responses: {
    id: number
    answer: string
  }[]
}

export const processDocuments = async (
  params: ProcessDocumentsRequest
): Promise<ProcessDocumentsResponse> => {
  try {
    const response = await axios.post<ProcessDocumentsResponse>(
      `${API_BASE_URL}/vault/process-documents`,
      params,
      {
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json'
        }
      }
    )
    return response.data
  } catch (error) {
    console.error('Error processing documents:', error)
    throw error
  }
}
