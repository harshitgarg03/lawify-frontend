import { privateClient, ApiError } from './client'
import { useQuery } from '@tanstack/react-query'

export interface UsageResponse {
  isSubscribed: boolean
  toolCallsUsed: number
  toolCallsLimit: number
}

export interface UsageStats {
  remaining: number
  percentage: number
  isNearLimit: boolean
  isAtLimit: boolean
}

/**
 * Fetch user's current usage statistics
 */
export const getUserUsage = async (): Promise<UsageResponse> => {
  try {
    const response = await privateClient.get<UsageResponse>('/api/usage')
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error fetching usage data:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }

    // Fallback behavior for API failures
    return {
      isSubscribed: false,
      toolCallsUsed: 0,
      toolCallsLimit: 100
    }
  }
}

/**
 * Calculate derived usage statistics
 */
export const calculateUsageStats = (usage: UsageResponse): UsageStats => {
  const remaining = Math.max(0, usage.toolCallsLimit - usage.toolCallsUsed)
  const percentage = usage.isSubscribed ? 0 : (usage.toolCallsUsed / usage.toolCallsLimit) * 100

  return {
    remaining,
    percentage: Math.min(100, percentage),
    isNearLimit: !usage.isSubscribed && remaining <= 10,
    isAtLimit: !usage.isSubscribed && usage.toolCallsUsed >= usage.toolCallsLimit
  }
}

/**
 * React Query hook for usage data with 5-minute cache
 */
export const useUsage = (userId: string) => {
  return useQuery({
    queryKey: ['usage', userId],
    queryFn: getUserUsage,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (renamed from cacheTime)
    refetchOnWindowFocus: false,
    enabled: !!userId, // Only fetch when user ID is available
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.isAuthError()) {
        return false // Don't retry auth errors
      }
      return failureCount < 2
    }
  })
}

/**
 * Hook that provides both usage data and calculated stats
 */
export const useUsageStats = (userId: string) => {
  const { data: usage, ...queryResult } = useUsage(userId)

  const stats = usage ? calculateUsageStats(usage) : null

  return {
    usage,
    stats,
    ...queryResult
  }
}

/**
 * Check if user can access a feature based on usage limits
 */
export const checkFeatureAccess = (usage: UsageResponse): boolean => {
  if (usage.isSubscribed) {
    return true
  }

  return usage.toolCallsUsed < usage.toolCallsLimit
}
