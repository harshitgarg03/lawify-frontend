import { privateClient } from './client'
import { useMutation, useQueryClient } from '@tanstack/react-query'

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

export interface CreateCrossQuestionRequest {
  meeting_id: string
  question: string
  answer?: string
}

export interface CreateCrossQuestionResponse {
  success: boolean
  id: number
  meeting_id: string
  question: string
  answer: string
  created_at: string
}

export interface UpdateCrossQuestionRequest {
  question: string
  answer: string
}

export interface UpdateCrossQuestionResponse {
  success: boolean
  id: number
  meeting_id: number
  question: string
  answer: string
  updated_at: string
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

export const createCrossQuestion = async (
  data: CreateCrossQuestionRequest
): Promise<CreateCrossQuestionResponse> => {
  try {
    const response = await privateClient.post<CreateCrossQuestionResponse>(
      '/cross-questioning/create',
      data
    )

    console.log('Create cross question API success:', response.data)
    return response.data
  } catch (error) {
    console.error('Error creating cross question:', error)
    throw error
  }
}

export const updateCrossQuestion = async (
  id: number,
  data: UpdateCrossQuestionRequest
): Promise<UpdateCrossQuestionResponse> => {
  try {
    const response = await privateClient.put<UpdateCrossQuestionResponse>(
      `/cross-questioning/update/${id}`,
      data
    )

    console.log('Update cross question API success:', response.data)
    return response.data
  } catch (error) {
    console.error('Error updating cross question:', error)
    throw error
  }
}

// React Query Hooks
export const useCreateCrossQuestion = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createCrossQuestion,
    onSuccess: (data) => {
      // Invalidate call details to refresh the cross questions list
      queryClient.invalidateQueries({ queryKey: ['call-details', data.meeting_id] })
    },
    onError: (error) => {
      console.error('Failed to create cross question:', error)
    }
  })
}

export const useUpdateCrossQuestion = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateCrossQuestionRequest }) =>
      updateCrossQuestion(id, data),
    onSuccess: (data) => {
      // Invalidate call details to refresh the cross questions list
      queryClient.invalidateQueries({ queryKey: ['call-details', data.meeting_id.toString()] })
    },
    onError: (error) => {
      console.error('Failed to update cross question:', error)
    }
  })
}
