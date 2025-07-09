import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'

const API_BASE_URL = getAPIBaseURL()

// Types based on the FastAPI schema
export interface CrossQuestioningMessage {
  text: string
  language: string
  speakerId: string
  timestamp: number
  meetingId: string
  userId: string
}

export interface CrossQuestioningRequest {
  messages: CrossQuestioningMessage[]
}

export interface Question {
  question: string
  relevance_score: number
}

export interface CrossQuestioningResponse {
  questions: Question[]
  message: string
  success: boolean
}

// API Functions
export const generateCrossQuestions = async (
  data: CrossQuestioningRequest,
  accessToken?: string
): Promise<CrossQuestioningResponse> => {
  try {
    const headers: Record<string, string> = {
      accept: 'application/json',
      'Content-Type': 'application/json'
    }

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.post<CrossQuestioningResponse>(
      `${API_BASE_URL}/cross-questioning/generate`,
      data,
      { headers }
    )

    console.log('Cross questions API success:', response.data)
    return response.data
  } catch (error) {
    console.error('Error generating cross questions:', error)
    if (axios.isAxiosError(error)) {
      console.error('API Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      })
    }
    throw error
  }
}
