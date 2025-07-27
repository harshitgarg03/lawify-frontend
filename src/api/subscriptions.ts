import { privateClient, ApiError } from './client'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  UserSubscription,
  PaymentIntent,
  SetupIntent,
  CreateSubscriptionRequest,
  CreateSubscriptionFromSetupIntentRequest,
  UpdateSubscriptionRequest,
  CancelSubscriptionRequest,
  CreatePaymentIntentRequest,
  SubscriptionUsage
} from '@models/subscription'

export const getUserSubscription = async (): Promise<UserSubscription | null> => {
  try {
    const response = await privateClient.get<UserSubscription>('/api/subscriptions/user')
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

export const createSetupIntent = async (): Promise<SetupIntent> => {
  try {
    const response = await privateClient.post<SetupIntent>('/api/subscriptions/setup-intent')
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error creating setup intent:', error.message)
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

export const createSubscriptionFromSetupIntent = async (
  request: CreateSubscriptionFromSetupIntentRequest
): Promise<UserSubscription> => {
  try {
    const response = await privateClient.post<UserSubscription>(
      '/api/subscriptions/from-setup-intent',
      request
    )
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error creating subscription from setup intent:', error.message)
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

export const getSubscriptionUsage = async (): Promise<SubscriptionUsage> => {
  try {
    const response = await privateClient.get<SubscriptionUsage>('/api/subscriptions/usage')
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

export const useUserSubscription = () => {
  return useQuery({
    queryKey: ['subscription'],
    queryFn: () => getUserSubscription(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000 // 10 minutes
  })
}

export const useSubscriptionUsage = () => {
  return useQuery({
    queryKey: ['subscription-usage'],
    queryFn: () => getSubscriptionUsage(),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000 // 5 minutes
  })
}

// Manual API call functions for use with React Query refetching
export const useSubscriptionRefetch = () => {
  const queryClient = useQueryClient()

  const refetchSubscriptionData = () => {
    queryClient.invalidateQueries({ queryKey: ['subscription'] })
    queryClient.invalidateQueries({ queryKey: ['subscription-usage'] })
  }

  return { refetchSubscriptionData }
}
