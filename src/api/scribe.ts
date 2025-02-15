import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { useQuery } from '@tanstack/react-query'

const API_BASE_URL = getAPIBaseURL()

interface MeetingNotesRequest {
  sender_id: number
  meeting_id: string
  audio_format: string
  date: string
}

interface MeetingNotesResponse {
  // You can extend this interface based on the actual response structure
  conversation_id: number
  status: string
}

export interface UserMeeting {
  conversation_id: number
  name: string
  created_at: string
  updated_at: string
}

export interface MeetingDetails {
  meeting_id: string
  meeting_name: string
  meeting_notes: string
  meeting_transcription: string
  azure_blob_url: string
}

export const createMeetingNotesConversation = async (
  params: MeetingNotesRequest
): Promise<MeetingNotesResponse> => {
  try {
    const response = await axios.post<MeetingNotesResponse>(
      `${API_BASE_URL}/meeting-notes`,
      params,
      {
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json'
        }
      }
    )
    return response.data
  } catch (error) {
    console.error('Error creating meeting notes conversation:', error)
    throw error
  }
}

export const listUserMeetings = async (userId: number): Promise<UserMeeting[]> => {
  try {
    if (!userId || parseInt(userId.toString()) === 0) return []
    const response = await axios.get<UserMeeting[]>(`${API_BASE_URL}/meeting-notes/user-meetings`, {
      params: {
        user_id: userId.toString()
      },
      headers: {
        accept: 'application/json'
      }
    })
    return response.data
  } catch (error) {
    console.error('Error fetching user meetings:', error)
    return []
  }
}

export const useUserMeetings = (userId: number) => {
  const query = useQuery({
    queryKey: ['user-meetings', userId],
    queryFn: () => listUserMeetings(userId),
    enabled: userId > 0 // Only fetch if we have a valid user ID
  })

  return query
}

export const getMeetingDetails = async (meetingId: number): Promise<MeetingDetails> => {
  try {
    if (!meetingId || parseInt(meetingId.toString()) === 0) {
      throw new Error('Invalid meeting ID')
    }
    const response = await axios.get<MeetingDetails>(
      `${API_BASE_URL}/meeting-notes/meeting-details`,
      {
        params: {
          meeting_id: meetingId.toString()
        },
        headers: {
          accept: 'application/json'
        }
      }
    )
    return response.data
  } catch (error) {
    console.error('Error fetching meeting details:', error)
    throw error
  }
}

export const useMeetingDetails = (meetingId: number) => {
  const query = useQuery({
    queryKey: ['meeting-details', meetingId],
    queryFn: () => getMeetingDetails(meetingId),
    enabled: meetingId > 0 // Only fetch if we have a valid meeting ID
  })

  return query
}
