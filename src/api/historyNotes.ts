import { privateClient, ApiError } from './client'

export interface SaveHistoryNoteRequest {
  hearing_uuid: string
  notes: string
}

export interface HistoryNoteResponse {
  success: boolean
  message: string
  data?: {
    hearing_uuid: string
    notes: string
    updated_at: string
  }
}

export const saveHistoryNote = async (
  hearingUuid: string,
  notes: string,
  oldNotes?: string
): Promise<HistoryNoteResponse> => {
  try {
    const payload = {
      uuid: hearingUuid,
      changes: {
        notes: {
          old_value: oldNotes || null,
          updated_value: notes
        }
      },
      table_name: 'track__district__history'
    }

    console.log('Sending history note update with payload:', payload)
    const response = await privateClient.post('/api/edited-info/track', payload)

    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error saving history note:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}

export const getHistoryNote = async (hearingUuid: string): Promise<string> => {
  try {
    const response = await privateClient.get(`/api/edited-info/track/${hearingUuid}`)
    return response.data?.notes || ''
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error fetching history note:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    return ''
  }
}
