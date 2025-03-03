import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { categorizeConversations } from '@helpers/conversations'
import { Conversation } from '@models/conversations'
import { getAPIBaseURL } from '@constants/env.constants'

const API_BASE_URL = getAPIBaseURL()

export const getConversations = async (
  sender_id: number,
  accessToken?: string
): Promise<Conversation[]> => {
  try {
    if (!sender_id) return []

    const headers: Record<string, string> = {
      accept: 'application/json'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.get<Conversation[]>(`${API_BASE_URL}/conversations/${sender_id}`, {
      headers
    })
    return response.data
  } catch (error) {
    console.error('Error fetching conversations:', error)
    return []
  }
}

export const useConversations = (sender_id: number, accessToken?: string) => {
  const query = useQuery({
    queryKey: ['conversations', sender_id],
    queryFn: () => getConversations(sender_id, accessToken),
    select: (data) => categorizeConversations(data)
  })

  return query
}
