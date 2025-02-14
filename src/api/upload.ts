import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'

const API_BASE_URL = getAPIBaseURL()

interface UploadResponse {
  file_url: string
}

export const uploadFile = async (file: File, customFileName?: string): Promise<string> => {
  try {
    const formData = new FormData()

    // If customFileName is provided, create a new File object with the custom name
    if (customFileName) {
      const newFile = new File([file], customFileName, { type: file.type })
      formData.append('file', newFile)
    } else {
      formData.append('file', file)
    }

    const response = await axios.post<UploadResponse>(`${API_BASE_URL}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    return response.data.file_url
  } catch (error) {
    console.error('Error uploading file:', error)
    return ''
  }
}
