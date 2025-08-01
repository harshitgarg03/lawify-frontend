import { privateClient } from '../api/client'

export interface FieldChange {
  old_value: string
  updated_value: string
}

export interface EditedInfoPayload {
  uuid: string
  changes: Record<string, FieldChange>
  table_name: string
}

export interface EditedInfoResponse {
  success: boolean
  message?: string
  data?: any
}

class EditedInfoService {
  /**
   * Save edited information to backend
   */
  async saveEditedInfo(payload: EditedInfoPayload): Promise<EditedInfoResponse> {
    try {
      const response = await privateClient.put('/edited-info/track', payload)
      return {
        success: true,
        data: response.data
      }
    } catch (error: any) {
      console.error('Error saving edited info:', error)
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to save changes'
      }
    }
  }

  /**
   * Save basic information changes
   */
  async saveBasicInfo(
    uuid: string,
    changes: Record<string, FieldChange>
  ): Promise<EditedInfoResponse> {
    return this.saveEditedInfo({
      uuid,
      changes,
      table_name: 'track__district__basic_information'
    })
  }

  /**
   * Save party information changes
   */
  async savePartyInfo(
    uuid: string,
    changes: Record<string, FieldChange>
  ): Promise<EditedInfoResponse> {
    return this.saveEditedInfo({
      uuid,
      changes,
      table_name: 'track__district__parties'
    })
  }
}

export const editedInfoService = new EditedInfoService()
