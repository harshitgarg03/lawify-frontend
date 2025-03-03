import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'

const API_BASE_URL = getAPIBaseURL()

interface UploadResponse {
  file_url: string
}

export const uploadFile = async (
  file: File,
  customFileName?: string,
  accessToken?: string
): Promise<string> => {
  try {
    const formData = new FormData()

    // If customFileName is provided, create a new File object with the custom name
    if (customFileName) {
      const newFile = new File([file], customFileName, { type: file.type })
      formData.append('file', newFile)
    } else {
      formData.append('file', file)
    }

    const headers: Record<string, string> = {
      'Content-Type': 'multipart/form-data'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.post<UploadResponse>(`${API_BASE_URL}/upload`, formData, {
      headers
    })

    return response.data.file_url
  } catch (error) {
    console.error('Error uploading file:', error)
    return ''
  }
}

interface VaultUploadResponse {
  file_url: string
}

export const uploadToVault = async (
  file: File,
  userId: number,
  tags?: string[],
  customFileName?: string,
  accessToken?: string
): Promise<string> => {
  try {
    const formData = new FormData()

    // If customFileName is provided, create a new File object with the custom name
    if (customFileName) {
      const newFile = new File([file], customFileName, { type: file.type })
      formData.append('file', newFile)
    } else {
      formData.append('file', file)
    }

    formData.append('userid', userId.toString())
    // Add tags if provided
    if (tags && tags.length > 0) {
      // Convert tags array to comma-separated string
      formData.append('tags', tags.join(','))
    }

    const headers: Record<string, string> = {
      'Content-Type': 'multipart/form-data',
      accept: 'application/json'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.post<VaultUploadResponse>(
      `${API_BASE_URL}/vault/upload`,
      formData,
      { headers }
    )

    return response.data.file_url
  } catch (error) {
    console.error('Error uploading file to vault:', error)
    return ''
  }
}
