import { privateClient, ApiError } from './client'

export interface ManualOrderData {
  cnr_number: string
  order_date: string
  order_details: string
  manual_entry: boolean
  file?: File
}

export interface ManualOrderResponse {
  success: boolean
  message: string
  data?: {
    id: number
    cnr_number: string
    order_date: string
    order_details: string
    order_number: string
    file_url?: string
    created_at: string
  }
}

export const createManualOrder = async (data: ManualOrderData): Promise<ManualOrderResponse> => {
  try {
    const formData = new FormData()
    formData.append('cnr_number', data.cnr_number)
    formData.append('order_date', data.order_date)
    formData.append('order_details', data.order_details)
    formData.append('manual_entry', 'true')

    if (data.file) {
      formData.append('file', data.file)
    }

    const response = await privateClient.post('/district-court-track/manual-order', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      timeout: 60000 // Increase timeout to 60 seconds for file uploads
    })

    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error creating manual order:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}
