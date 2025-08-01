import { useQuery } from '@tanstack/react-query'
import { privateClient, ApiError } from './client'
import { categorizeConversations } from '@helpers/conversations'
import { Conversation } from '@models/conversations'

export const getConversations = async (): Promise<Conversation[]> => {
  try {
    const response = await privateClient.get<Conversation[]>(`/conversations/`)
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

export const useConversations = (sender_id: string) => {
  const query = useQuery({
    queryKey: ['conversations', sender_id],
    queryFn: () => getConversations(),
    select: (data) => categorizeConversations(data),
    enabled: !!sender_id
  })

  return query
}
