import { privateClient } from './client'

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
  data: CrossQuestioningRequest
): Promise<CrossQuestioningResponse> => {
  try {
    const response = await privateClient.post<CrossQuestioningResponse>(
      '/cross-questioning/generate',
      data
    )

    console.log('Cross questions API success:', response.data)
    return response.data
  } catch (error) {
    console.error('Error generating cross questions:', error)
    throw error
  }
}
