import { privateClient, ApiError } from './client'
import { useQuery } from '@tanstack/react-query'

export interface VaultFile {
  id: number
  file_name: string
  file_url: string
  tags: string[]
}

export const listVaultFiles = async (userId: number): Promise<VaultFile[]> => {
  try {
    if (!userId) return []

    const response = await privateClient.get<VaultFile[]>('/vault/list', {
      params: {
        userid: userId
      }
    })

    const data = response?.data
    return data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error fetching vault files:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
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
