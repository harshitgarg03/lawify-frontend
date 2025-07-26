import { privateClient, ApiError } from './client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type {
  UserSubscription,
  PaymentIntent,
  CreateSubscriptionRequest,
  UpdateSubscriptionRequest,
  CancelSubscriptionRequest,
  CreatePaymentIntentRequest,
  SubscriptionUsage
} from '@models/subscription'

export const getUserSubscription = async (userId: number): Promise<UserSubscription | null> => {
  try {
    if (!userId) return null

    const response = await privateClient.get<UserSubscription>(`/api/subscriptions/user/${userId}`)
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 404) {
        return null // No subscription found
      }
      console.error('Error fetching user subscription:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    return null
  }
}

export const createPaymentIntent = async (
  request: CreatePaymentIntentRequest
): Promise<PaymentIntent> => {
  try {
    const response = await privateClient.post<PaymentIntent>(
      '/api/subscriptions/payment-intent',
      request
    )
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error creating payment intent:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}

export const createSubscription = async (
  request: CreateSubscriptionRequest
): Promise<UserSubscription> => {
  try {
    const response = await privateClient.post<UserSubscription>('/api/subscriptions', request)
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error creating subscription:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}

export const updateSubscription = async (
  request: UpdateSubscriptionRequest
): Promise<UserSubscription> => {
  try {
    const response = await privateClient.put<UserSubscription>(
      `/api/subscriptions/${request.subscriptionId}`,
      { tier: request.tier }
    )
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error updating subscription:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}

export const cancelSubscription = async (
  request: CancelSubscriptionRequest
): Promise<UserSubscription> => {
  try {
    const response = await privateClient.delete<UserSubscription>(
      `/api/subscriptions/${request.subscriptionId}`,
      {
        data: { cancelAtPeriodEnd: request.cancelAtPeriodEnd }
      }
    )
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error canceling subscription:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}

export const getSubscriptionUsage = async (userId: number): Promise<SubscriptionUsage> => {
  try {
    if (!userId) {
      throw new Error('User ID is required')
    }

    const response = await privateClient.get<SubscriptionUsage>(
      `/api/subscriptions/usage/${userId}`
    )
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error fetching subscription usage:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}

export const createCustomerPortalSession = async (request: {
  userId: number
  returnUrl: string
}): Promise<{ url: string }> => {
  try {
    const response = await privateClient.post<{ url: string }>(
      '/api/subscriptions/customer-portal',
      request
    )
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error creating customer portal session:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}

// React Query Hooks

export const useUserSubscription = (userId: number) => {
  return useQuery({
    queryKey: ['subscription', userId],
    queryFn: () => getUserSubscription(userId),
    enabled: userId > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000 // 10 minutes
  })
}

export const useSubscriptionUsage = (userId: number) => {
  return useQuery({
    queryKey: ['subscription-usage', userId],
    queryFn: () => getSubscriptionUsage(userId),
    enabled: userId > 0,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000 // 5 minutes
  })
}

export const useCreatePaymentIntent = () => {
  return useMutation({
    mutationFn: createPaymentIntent,
    onError: (error) => {
      console.error('Payment intent creation failed:', error)
    }
  })
}

export const useCreateSubscription = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createSubscription,
    onSuccess: (data) => {
      // Invalidate and refetch subscription data
      queryClient.invalidateQueries({ queryKey: ['subscription', data.userId] })
      queryClient.invalidateQueries({ queryKey: ['subscription-usage', data.userId] })
    },
    onError: (error) => {
      console.error('Subscription creation failed:', error)
    }
  })
}

export const useUpdateSubscription = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateSubscription,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['subscription', data.userId] })
      queryClient.invalidateQueries({ queryKey: ['subscription-usage', data.userId] })
    },
    onError: (error) => {
      console.error('Subscription update failed:', error)
    }
  })
}

export const useCancelSubscription = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: cancelSubscription,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['subscription', data.userId] })
      queryClient.invalidateQueries({ queryKey: ['subscription-usage', data.userId] })
    },
    onError: (error) => {
      console.error('Subscription cancelation failed:', error)
    }
  })
}

export const useCustomerPortal = () => {
  return useMutation({
    mutationFn: createCustomerPortalSession,
    onSuccess: (data) => {
      window.location.href = data.url
    },
    onError: (error) => {
      console.error('Customer portal creation failed:', error)
    }
  })
}
