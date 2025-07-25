import { ApiError } from './client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type {
  UserSubscription,
  PaymentIntent,
  CreateSubscriptionRequest,
  UpdateSubscriptionRequest,
  CancelSubscriptionRequest,
  CreatePaymentIntentRequest,
  SubscriptionUsage,
  SubscriptionTier
} from '@models/subscription'

export const getUserSubscription = async (userId: number): Promise<UserSubscription | null> => {
  try {
    if (!userId) return null

    // Mock API response - simulate different subscription scenarios
    const mockScenarios = [
      // Active Plus subscription
      {
        id: 'sub_plus_123',
        userId,
        tier: 'plus' as SubscriptionTier,
        status: 'active' as const,
        currentPeriodStart: new Date().toISOString(),
        currentPeriodEnd: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
        cancelAtPeriodEnd: false,
        stripeSubscriptionId: 'sub_stripe_plus_123',
        stripeCustomerId: 'cus_stripe_123',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      },
      // No subscription
      null,
      // Canceled subscription
      {
        id: 'sub_canceled_123',
        userId,
        tier: 'pro' as SubscriptionTier,
        status: 'canceled' as const,
        currentPeriodStart: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        currentPeriodEnd: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        cancelAtPeriodEnd: true,
        stripeSubscriptionId: 'sub_stripe_canceled_123',
        stripeCustomerId: 'cus_stripe_123',
        createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      }
    ]

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 800))

    // Return different scenarios based on userId for testing
    const scenarioIndex = userId % mockScenarios.length
    return mockScenarios[scenarioIndex]
  } catch (error) {
    if (error instanceof ApiError) {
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
    // Mock Stripe payment intent creation
    const tierPrices = {
      plus: 3500, // $35.00
      pro: 7000, // $70.00
      enterprise: 10000 // $100.00
    }

    const mockPaymentIntent: PaymentIntent = {
      id: `pi_mock_${Date.now()}_${request.tier}`,
      clientSecret: `pi_mock_${Date.now()}_secret_${Math.random().toString(36)}`,
      amount: tierPrices[request.tier],
      currency: request.currency || 'usd',
      status: 'requires_payment_method'
    }

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 600))

    return mockPaymentIntent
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
    const mockSubscription: UserSubscription = {
      id: `sub_new_${Date.now()}`,
      userId: request.userId,
      tier: request.tier,
      status: 'active',
      currentPeriodStart: new Date().toISOString(),
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      cancelAtPeriodEnd: false,
      stripeSubscriptionId: `sub_stripe_${Date.now()}`,
      stripeCustomerId: `cus_stripe_${request.userId}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Simulate payment processing delay
    await new Promise((resolve) => setTimeout(resolve, 2500))

    return mockSubscription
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
    // Mock subscription update
    const mockUpdatedSubscription: UserSubscription = {
      id: request.subscriptionId,
      userId: 1, // This would come from the existing subscription
      tier: request.tier,
      status: 'active',
      currentPeriodStart: new Date().toISOString(),
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      cancelAtPeriodEnd: false,
      stripeSubscriptionId: `sub_stripe_updated_${Date.now()}`,
      stripeCustomerId: 'cus_stripe_existing',
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString()
    }

    await new Promise((resolve) => setTimeout(resolve, 1200))

    return mockUpdatedSubscription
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
    const mockCanceledSubscription: UserSubscription = {
      id: request.subscriptionId,
      userId: 1, // This would come from the existing subscription
      tier: 'plus', // This would come from the existing subscription
      status: request.cancelAtPeriodEnd ? 'active' : 'canceled',
      currentPeriodStart: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      currentPeriodEnd: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      cancelAtPeriodEnd: request.cancelAtPeriodEnd,
      stripeSubscriptionId: 'sub_stripe_canceled',
      stripeCustomerId: 'cus_stripe_existing',
      createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString()
    }

    await new Promise((resolve) => setTimeout(resolve, 1000))

    return mockCanceledSubscription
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

    const mockUsage: SubscriptionUsage = {
      casesUsed: Math.floor(Math.random() * 30) + 5, // 5-35 cases used
      documentsUsed: Math.floor(Math.random() * 200) + 50, // 50-250 documents
      usersUsed: Math.floor(Math.random() * 3) + 1, // 1-4 users
      periodStart: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      periodEnd: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString()
    }

    await new Promise((resolve) => setTimeout(resolve, 400))

    return mockUsage
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error fetching subscription usage:', error.message)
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
