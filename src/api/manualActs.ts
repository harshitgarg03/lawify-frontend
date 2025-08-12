import { privateClient, ApiError } from './client'

export interface ManualActData {
  cnr_number: string
  act_name: string
  section: string
  manual_entry: boolean
}

export interface ManualActResponse {
  success: boolean
  message: string
  data?: {
    id: number
    cnr_number: string
    act_name: string
    section: string
    created_at: string
  }
}

export const createManualAct = async (data: ManualActData): Promise<ManualActResponse> => {
  try {
    const response = await privateClient.post('/district-court-track/manual-acts', data, {
      timeout: 30000
    })

    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error creating manual act:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}
