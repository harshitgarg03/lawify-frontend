import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { useQuery } from '@tanstack/react-query'

const API_BASE_URL = getAPIBaseURL()

export interface VaultFile {
  id: number
  file_name: string
  file_url: string
  tags: string[]
}

export const listVaultFiles = async (
  userId: number,
  accessToken?: string
): Promise<VaultFile[]> => {
  try {
    if (!userId) return []

    const headers: Record<string, string> = {
      accept: 'application/json'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.get<VaultFile[]>(`${API_BASE_URL}/vault/list`, {
      params: {
        userid: userId
      },
      headers
    })
    return response.data
  } catch (error) {
    console.error('Error fetching vault files:', error)
    return []
  }
}

export const useVaultFiles = (userId: number, accessToken?: string) => {
  const query = useQuery({
    queryKey: ['vault-files', userId, accessToken],
    queryFn: () => listVaultFiles(userId, accessToken),
    enabled: userId > 0 && !!accessToken // Only fetch if we have a valid user ID and access token
  })

  return query
}
