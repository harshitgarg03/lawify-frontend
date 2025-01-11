import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { categorizeConversations } from '@helpers/conversations'
import { Conversation } from '@models/conversations'
import { getAPIBaseURL } from '@constants/env.constants'

const API_BASE_URL = getAPIBaseURL()

export const getConversations = async (sender_id: number): Promise<Conversation[]> => {
  try {
    if (!sender_id) return []
    const response = await axios.get<Conversation[]>(`${API_BASE_URL}/conversations/${sender_id}`)
    return response.data
  } catch (error) {
    console.error('Error fetching conversations:', error)
    throw error
  }
}

export const useConversations = (sender_id: number) => {
  const query = useQuery({
    queryKey: ['conversations', sender_id],
    queryFn: () => getConversations(sender_id),
    select: (data) => categorizeConversations(data)
  })

  return query
}
