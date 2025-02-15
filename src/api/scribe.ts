import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { useQuery } from '@tanstack/react-query'

const API_BASE_URL = getAPIBaseURL()

interface CallRequest {
  sender_id: number
  meeting_id: string
  audio_format: string
  date: string
}

interface CallResponse {
  id: number
  meeting_notes: string
}

export interface UserCall {
  meeting_id: string
  meeting_name: string
}

export interface CallDetails {
  meeting_id: string
  meeting_name: string
  meeting_notes: string
  meeting_transcription: string
  azure_blob_url: string
}

export const createCall = async (params: CallRequest): Promise<CallResponse> => {
  try {
    const response = await axios.post<CallResponse>(`${API_BASE_URL}/meeting-notes`, params, {
      headers: {
        accept: 'application/json',
        'Content-Type': 'application/json'
      }
    })
    return response.data
  } catch (error) {
    console.error('Error creating call:', error)
    throw error
  }
}

export const listUserCalls = async (userId: number): Promise<UserCall[]> => {
  try {
    if (!userId || parseInt(userId.toString()) === 0) return []
    const response = await axios.get<{ meetings: UserCall[] }>(
      `${API_BASE_URL}/meeting-notes/user-meetings`,
      {
        params: {
          user_id: userId.toString()
        },
        headers: {
          accept: 'application/json'
        }
      }
    )
    return response?.data?.meetings || []
  } catch (error) {
    console.error('Error fetching user calls:', error)
    return []
  }
}

export const useUserCalls = (userId: number) => {
  const query = useQuery({
    queryKey: ['user-calls', userId],
    queryFn: () => listUserCalls(userId),
    enabled: userId > 0 // Only fetch if we have a valid user ID
  })

  return query
}

export const getCallDetails = async (callId: number): Promise<CallDetails> => {
  try {
    if (!callId || parseInt(callId.toString()) === 0) {
      throw new Error('Invalid call ID')
    }
    const response = await axios.get<CallDetails>(`${API_BASE_URL}/meeting-notes/meeting-details`, {
      params: {
        meeting_id: callId.toString()
      },
      headers: {
        accept: 'application/json'
      }
    })
    return response.data
  } catch (error) {
    console.error('Error fetching call details:', error)
    throw error
  }
}

export const useCallDetails = (callId: number) => {
  const query = useQuery({
    queryKey: ['call-details', callId],
    queryFn: () => getCallDetails(callId),
    enabled: callId > 0 // Only fetch if we have a valid call ID
  })

  return query
}
