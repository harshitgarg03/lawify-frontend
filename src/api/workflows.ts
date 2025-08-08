import { workflowsClient, ApiError } from './client'
import { useQuery } from '@tanstack/react-query'

export interface WorkflowMetadata {
  current_step: number
  prompt: string
  context: string
  data: string
  created_at: string
  updated_at: string
}

export interface WorkflowStep {
  agent_type: string
  prompt: string
  notes: string
  status: string
  created_at: string
  updated_at: string
}

export interface Workflow {
  workflow_id: string
  metadata: WorkflowMetadata
  steps: WorkflowStep[]
}

export interface GetWorkflowResponse {
  success: boolean
  message: string
  workflow: Workflow
}

export const getWorkflowById = async (workflowId: string): Promise<GetWorkflowResponse> => {
  try {
    if (!workflowId) {
      throw new Error('workflowId is required')
    }

    const response = await workflowsClient.get<GetWorkflowResponse>(`/workflows/${workflowId}`)
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error fetching workflow:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}

export const useWorkflow = (workflowId: string) => {
  return useQuery({
    queryKey: ['workflows', workflowId],
    queryFn: () => getWorkflowById(workflowId),
    enabled: !!workflowId
  })
}
