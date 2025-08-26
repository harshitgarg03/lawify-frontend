import { workflowsClient, ApiError } from './client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ProcessedFile } from '@redux/slices/filesSlice'

export interface CreateAgentRequest {
  prompt: string
  data: string
  files?: {
    id: string
    name: string
    type: string
    size: number
    base64Data: string
  }[]
}

export interface CreateAgentResponse {
  success: boolean
  message: string
  task_id: string
  workflow_id: string
  status: string
}

export const createAgent = async (payload: CreateAgentRequest): Promise<CreateAgentResponse> => {
  try {
    const response = await workflowsClient.post<CreateAgentResponse>('/agents/', payload)
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error creating agent:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}

export const useCreateAgent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createAgent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] })
    }
  })
}
