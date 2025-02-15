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

export const listVaultFiles = async (userId: number): Promise<VaultFile[]> => {
  try {
    if (!userId) return []
    const response = await axios.get<VaultFile[]>(`${API_BASE_URL}/vault/list`, {
      params: {
        userid: userId
      },
      headers: {
        accept: 'application/json'
      }
    })
    return response.data
  } catch (error) {
    console.error('Error fetching vault files:', error)
    return []
  }
}

export const useVaultFiles = (userId: number) => {
  const query = useQuery({
    queryKey: ['vault-files', userId],
    queryFn: () => listVaultFiles(userId)
  })

  return query
}
