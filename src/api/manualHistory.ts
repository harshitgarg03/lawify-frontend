import { privateClient, ApiError } from './client'

export interface ManualHistoryData {
  cnr_number: string
  judge: string
  business_date: string
  hearing_date: string
  purpose: string
  notes?: string
  manual_entry: boolean
}

export interface ManualHistoryResponse {
  success: boolean
  message: string
  data?: {
    id: number
    cnr_number: string
    judge: string
    business_date: string
    hearing_date: string
    purpose: string
    notes?: string
    created_at: string
  }
}

export const createManualHistory = async (
  data: ManualHistoryData
): Promise<ManualHistoryResponse> => {
  try {
    const response = await privateClient.post('/district-court-track/manual-history', data, {
      timeout: 30000
    })

    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error creating manual history:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}
