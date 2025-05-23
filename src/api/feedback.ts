import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { MessageFeedback } from '@models/feedback'

const API_BASE_URL = getAPIBaseURL()

interface FeedbackResponse {
  id: number
}

export const createFeedback = async (
  feedback: MessageFeedback,
  accessToken?: string
): Promise<boolean> => {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      accept: 'application/json'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.post<FeedbackResponse>(
      `${API_BASE_URL}/feedback/create`,
      feedback,
      { headers }
    )

    const success = response?.data?.id != 0
    return success
  } catch (error) {
    console.error('Error submitting feedback:', error)
    return false
  }
}
