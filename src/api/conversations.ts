import { useQuery } from '@tanstack/react-query'
import { privateClient, ApiError } from './client'
import { categorizeConversations } from '@helpers/conversations'
import { Conversation } from '@models/conversations'

export const getConversations = async (sender_id: number): Promise<Conversation[]> => {
  try {
    if (!sender_id) return []

    const response = await privateClient.get<Conversation[]>(`/conversations/${sender_id}`)
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error fetching conversations:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    return []
  }
}

export const useConversations = (sender_id: number) => {
  const query = useQuery({
    queryKey: ['conversations', sender_id],
    queryFn: () => getConversations(sender_id),
    select: (data) => categorizeConversations(data),
    enabled: sender_id > 0 // Only fetch if we have a valid sender ID
  })

  return query
}
