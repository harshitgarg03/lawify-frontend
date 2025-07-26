import { privateClient } from './client'
import { MessageFeedback } from '@models/feedback'

interface FeedbackResponse {
  id: number
}

export const createFeedback = async (feedback: MessageFeedback): Promise<boolean> => {
  try {
    const response = await privateClient.post<FeedbackResponse>('/feedback/create', feedback)

    const success = response?.data?.id != 0
    return success
  } catch (error) {
    console.error('Error submitting feedback:', error)
    return false
  }
}
