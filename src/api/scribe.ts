import { privateClient } from './client'
import { useQuery } from '@tanstack/react-query'
import { TranscriptionResult } from '@models/scribe'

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

export const createCall = async (params: CallRequest): Promise<CallResponse> => {
  try {
    const response = await privateClient.post<CallResponse>('/meeting-notes', params)
    return response.data
  } catch (error) {
    console.error('Error creating call:', error)
    throw error
  }
}

export const listUserCalls = async (userId: number): Promise<UserCall[]> => {
  try {
    if (!userId || parseInt(userId.toString()) === 0) return []

    const response = await privateClient.get<{ meetings: UserCall[] }>(
      '/meeting-notes/user-meetings',
      {
        params: {
          user_id: userId.toString()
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
    enabled: userId > 0
  })

  return query
}

export const getCallDetails = async (callId: string): Promise<CallDetails> => {
  try {
    if (!callId) {
      throw new Error('Invalid call ID')
    }

    const response = await privateClient.get<CallDetails>('/meeting-notes/meeting-details', {
      params: {
        meeting_id: callId.toString()
      }
    })
    return response.data
  } catch (error) {
    console.error('Error fetching call details:', error)
    throw error
  }
}

export const useCallDetails = (callId: string) => {
  const query = useQuery({
    queryKey: ['call-details', callId],
    queryFn: () => getCallDetails(callId),
    enabled: callId !== ''
  })

  return query
}
