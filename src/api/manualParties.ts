import { privateClient, ApiError } from './client'

export interface ManualPartyData {
  cnr_number: string
  party_name: string
  advocate_name: string
  party_type: 'PETITIONER' | 'RESPONDENT'
  manual_entry: boolean
}

export interface ManualPartyResponse {
  success: boolean
  message: string
  data?: {
    id: number
    cnr_number: string
    party_name: string
    advocate_name: string
    party_type: string
    created_at: string
  }
}

export const createManualParty = async (data: ManualPartyData): Promise<ManualPartyResponse> => {
  try {
    const response = await privateClient.post('/district-court-track/manual-parties', data, {
      timeout: 30000
    })

    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error creating manual party:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}
