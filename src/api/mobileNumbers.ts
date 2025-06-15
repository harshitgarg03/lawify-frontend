import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'

const API_BASE_URL = getAPIBaseURL()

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
export const getUserMobileNumbers = async (
  user_id: number,
  accessToken?: string
): Promise<UserMobileNumber[]> => {
  try {
    if (!user_id) return []

    const headers: Record<string, string> = {
      accept: 'application/json'
    }

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.get<UserMobileNumber[]>(
      `${API_BASE_URL}/user-mobile-numbers/user/${user_id}`,
      { headers }
    )
    return response.data
  } catch (error) {
    console.error('Error fetching user mobile numbers:', error)
    return []
  }
}

export const createMobileNumber = async (
  data: CreateMobileNumberRequest,
  accessToken?: string
): Promise<UserMobileNumber> => {
  try {
    const headers: Record<string, string> = {
      accept: 'application/json',
      'Content-Type': 'application/json'
    }

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.post<UserMobileNumber>(
      `${API_BASE_URL}/user-mobile-numbers`,
      data,
      { headers }
    )
    return response.data
  } catch (error) {
    console.error('Error creating mobile number:', error)
    throw error
  }
}

export const deleteMobileNumber = async (
  data: DeleteMobileNumberRequest,
  accessToken?: string
): Promise<DeleteUserMobileNumberResponse> => {
  try {
    const headers: Record<string, string> = {
      accept: 'application/json',
      'Content-Type': 'application/json'
    }

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.post<DeleteUserMobileNumberResponse>(
      `${API_BASE_URL}/user-mobile-numbers/delete`,
      data,
      { headers }
    )
    return response.data
  } catch (error) {
    console.error('Error deleting mobile number:', error)
    throw error
  }
}

export const setDefaultMobileNumber = async (
  data: SetDefaultMobileNumberRequest,
  accessToken?: string
): Promise<SetDefaultMobileNumberResponse> => {
  try {
    const headers: Record<string, string> = {
      accept: 'application/json',
      'Content-Type': 'application/json'
    }

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.post<SetDefaultMobileNumberResponse>(
      `${API_BASE_URL}/user-mobile-numbers/set-default`,
      data,
      { headers }
    )
    return response.data
  } catch (error) {
    console.error('Error setting default mobile number:', error)
    throw error
  }
}

// React Query Hooks
export const useUserMobileNumbers = (user_id: number, accessToken?: string) => {
  return useQuery({
    queryKey: ['mobileNumbers', user_id, accessToken],
    queryFn: () => getUserMobileNumbers(user_id, accessToken),
    enabled: user_id > 0 && !!accessToken
  })
}

export const useCreateMobileNumber = (accessToken?: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateMobileNumberRequest) => createMobileNumber(data, accessToken),
    onSuccess: (_, variables) => {
      // Invalidate and refetch mobile numbers for the user
      queryClient.invalidateQueries({ queryKey: ['mobileNumbers', variables.user_id] })
    }
  })
}

export const useDeleteMobileNumber = (accessToken?: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: DeleteMobileNumberRequest) => deleteMobileNumber(data, accessToken),
    onSuccess: (response) => {
      if (response.deleted) {
        // Invalidate and refetch all mobile numbers queries
        queryClient.invalidateQueries({ queryKey: ['mobileNumbers'] })
      }
      return response
    }
  })
}

export const useSetDefaultMobileNumber = (accessToken?: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: SetDefaultMobileNumberRequest) => setDefaultMobileNumber(data, accessToken),
    onSuccess: (response) => {
      if (response.updated) {
        // Invalidate and refetch all mobile numbers queries
        queryClient.invalidateQueries({ queryKey: ['mobileNumbers'] })
      }
      return response
    }
  })
}
