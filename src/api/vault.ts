import { privateClient, ApiError } from './client'
import { useQuery } from '@tanstack/react-query'

export interface VaultFile {
  id: number
  file_name: string
  file_url: string
  tags: string[]
}

export const listVaultFiles = async (): Promise<VaultFile[]> => {
  try {
    const response = await privateClient.get<VaultFile[]>('/vault/list')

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

export const useVaultFiles = (userId: string) => {
  const query = useQuery({
    queryKey: ['vault-files', userId],
    queryFn: () => listVaultFiles(),
    enabled: !!userId
  })

  return query
}
