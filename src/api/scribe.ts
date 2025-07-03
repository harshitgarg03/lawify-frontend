import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { useQuery } from '@tanstack/react-query'
import { TranscriptionResult } from '@models/scribe'

const API_BASE_URL = getAPIBaseURL()

interface CallRequest {
  sender_id: number
  meeting_id: string
  transcription_results: TranscriptionResult[]
}

interface CallResponse {
  meeting_id: string
  success: boolean
}

export interface UserCall {
  meeting_id: string
  meeting_name: string
}

export interface CrossQuestion {
  id: number
  question: string
  answer?: string
  created_at: string
  updated_at: string
}

export interface CallDetails {
  meeting_id: string
  meeting_name: string
  meeting_notes: string
  meeting_transcription: string
  azure_blob_url: string
  cross_questions?: CrossQuestion[]
}

export const createCall = async (
  params: CallRequest,
  accessToken?: string
): Promise<CallResponse> => {
  try {
    const headers: Record<string, string> = {
      accept: 'application/json',
      'Content-Type': 'application/json'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.post<CallResponse>(`${API_BASE_URL}/meeting-notes`, params, {
      headers
    })
    return response.data
  } catch (error) {
    console.error('Error creating call:', error)
    throw error
  }
}

export const listUserCalls = async (userId: number, accessToken?: string): Promise<UserCall[]> => {
  try {
    if (!userId || parseInt(userId.toString()) === 0) return []

    const headers: Record<string, string> = {
      accept: 'application/json'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.get<{ meetings: UserCall[] }>(
      `${API_BASE_URL}/meeting-notes/user-meetings`,
      {
        params: {
          user_id: userId.toString()
        },
        headers
      }
    )
    return response?.data?.meetings || []
  } catch (error) {
    console.error('Error fetching user calls:', error)
    return []
  }
}

export const useUserCalls = (userId: number, accessToken?: string) => {
  const query = useQuery({
    queryKey: ['user-calls', userId, accessToken],
    queryFn: () => listUserCalls(userId, accessToken),
    enabled: userId > 0 && !!accessToken // Only fetch if we have a valid user ID and access token
  })

  return query
}

export const getCallDetails = async (
  callId: string,
  accessToken?: string
): Promise<CallDetails> => {
  try {
    if (!callId) {
      throw new Error('Invalid call ID')
    }

    const headers: Record<string, string> = {
      accept: 'application/json'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.get<CallDetails>(`${API_BASE_URL}/meeting-notes/meeting-details`, {
      params: {
        meeting_id: callId.toString()
      },
      headers
    })
    return response.data
  } catch (error) {
    console.error('Error fetching call details:', error)
    throw error
  }
}

export const useCallDetails = (callId: string, accessToken?: string) => {
  const query = useQuery({
    queryKey: ['call-details', callId, accessToken],
    queryFn: () => getCallDetails(callId, accessToken),
    enabled: callId !== '' && !!accessToken // Only fetch if we have a valid call ID and access token
  })

  return query
}
