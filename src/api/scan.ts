import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { useQuery } from '@tanstack/react-query'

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

export interface ScanSheet {
  id: number
  created_at: string
  questions: {
    question: string
    responses: {
      document_id: number
      answer: string
    }[]
  }[]
}

export const listScanSheets = async (senderId: string): Promise<ScanSheet[]> => {
  try {
    if (!senderId) return []
    const response = await axios.get<ScanSheet[]>(`${API_BASE_URL}/vault/conversations`, {
      params: {
        sender_id: senderId
      },
      headers: {
        accept: 'application/json'
      }
    })
    return response.data
  } catch (error) {
    console.error('Error fetching scan sheets:', error)
    return []
  }
}

export const useScanSheets = (senderId: string) => {
  const query = useQuery({
    queryKey: ['scan-sheets', senderId],
    queryFn: () => listScanSheets(senderId)
  })

  return query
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
