import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { privateClient } from './client'

// Types
export interface UserMobileNumber {
  id: number
  user_id: number
  mobile_number: string
  is_default: boolean
}

export interface CreateMobileNumberRequest {
  user_id: number
  mobile_number: string
}

export interface DeleteMobileNumberRequest {
  user_id: number
  mobile_id: number
}

export interface SetDefaultMobileNumberRequest {
  user_id: number
  mobile_id: number
}

export interface DeleteUserMobileNumberResponse {
  message: string
  deleted: boolean
}

export interface SetDefaultMobileNumberResponse {
  message: string
  updated: boolean
}

// API Functions
export const getUserMobileNumbers = async (user_id: number): Promise<UserMobileNumber[]> => {
  try {
    if (!user_id) return []

    const response = await privateClient.get<UserMobileNumber[]>(
      `/user-mobile-numbers/user/${user_id}`
    )
    return response.data
  } catch (error) {
    console.error('Error fetching user mobile numbers:', error)
    return []
  }
}

export const createMobileNumber = async (
  data: CreateMobileNumberRequest
): Promise<UserMobileNumber> => {
  try {
    const response = await privateClient.post<UserMobileNumber>('/user-mobile-numbers', data)
    return response.data
  } catch (error) {
    console.error('Error creating mobile number:', error)
    throw error
  }
}

export const deleteMobileNumber = async (
  data: DeleteMobileNumberRequest
): Promise<DeleteUserMobileNumberResponse> => {
  try {
    const response = await privateClient.post<DeleteUserMobileNumberResponse>(
      '/user-mobile-numbers/delete',
      data
    )
    return response.data
  } catch (error) {
    console.error('Error deleting mobile number:', error)
    throw error
  }
}

export const setDefaultMobileNumber = async (
  data: SetDefaultMobileNumberRequest
): Promise<SetDefaultMobileNumberResponse> => {
  try {
    const response = await privateClient.post<SetDefaultMobileNumberResponse>(
      '/user-mobile-numbers/set-default',
      data
    )
    return response.data
  } catch (error) {
    console.error('Error setting default mobile number:', error)
    throw error
  }
}

// React Query Hooks
export const useUserMobileNumbers = (user_id: number) => {
  return useQuery({
    queryKey: ['mobileNumbers', user_id],
    queryFn: () => getUserMobileNumbers(user_id),
    enabled: user_id > 0
  })
}

export const useCreateMobileNumber = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateMobileNumberRequest) => createMobileNumber(data),
    onSuccess: (_, variables) => {
      // Invalidate and refetch mobile numbers for the user
      queryClient.invalidateQueries({ queryKey: ['mobileNumbers', variables.user_id] })
    }
  })
}

export const useDeleteMobileNumber = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: DeleteMobileNumberRequest) => deleteMobileNumber(data),
    onSuccess: (response) => {
      if (response.deleted) {
        // Invalidate and refetch all mobile numbers queries
        queryClient.invalidateQueries({ queryKey: ['mobileNumbers'] })
      }
      return response
    }
  })
}

export const useSetDefaultMobileNumber = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: SetDefaultMobileNumberRequest) => setDefaultMobileNumber(data),
    onSuccess: (response) => {
      if (response.updated) {
        // Invalidate and refetch all mobile numbers queries
        queryClient.invalidateQueries({ queryKey: ['mobileNumbers'] })
      }
      return response
    }
  })
}
