export type SubscriptionTier = 'plus' | 'pro' | 'enterprise'

export type SubscriptionStatus =
  | 'active'
  | 'canceled'
  | 'past_due'
  | 'incomplete'
  | 'trialing'
  | 'unpaid'

export interface SubscriptionPlan {
  id: string
  name: string
  tier: SubscriptionTier
  price: number
  currency: string
  interval: 'month' | 'year'
  features: string[]
  popular?: boolean
  stripeProductId?: string
  stripePriceId?: string
}

export interface UserSubscription {
  id: string
  userId: number
  tier: SubscriptionTier
  status: SubscriptionStatus
  currentPeriodStart: string
  currentPeriodEnd: string
  cancelAtPeriodEnd: boolean
  stripeSubscriptionId?: string
  stripeCustomerId?: string
  createdAt: string
  updatedAt: string
}

export interface CreateSubscriptionRequest {
  userId: number
  tier: SubscriptionTier
  paymentMethodId: string
}

export interface UpdateSubscriptionRequest {
  subscriptionId: string
  tier: SubscriptionTier
}

export interface CancelSubscriptionRequest {
  subscriptionId: string
  cancelAtPeriodEnd: boolean
}

export interface PaymentIntent {
  id: string
  clientSecret: string
  amount: number
  currency: string
  status:
    | 'requires_payment_method'
    | 'requires_confirmation'
    | 'requires_action'
    | 'processing'
    | 'succeeded'
    | 'canceled'
}

export interface CreatePaymentIntentRequest {
  userId: number
  tier: SubscriptionTier
  currency?: string
}

export interface SubscriptionLimits {
  maxCases: number
  maxDocuments: number
  maxUsers: number
  prioritySupport: boolean
  advancedFeatures: boolean
}

export interface SubscriptionUsage {
  casesUsed: number
  documentsUsed: number
  usersUsed: number
  periodStart: string
  periodEnd: string
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'plus_monthly',
    name: 'Plus',
    tier: 'plus',
    price: 35,
    currency: 'usd',
    interval: 'month',
    features: [
      'Up to 50 cases',
      'Document scanning',
      'Basic AI assistance',
      'Email support',
      '5GB storage'
    ]
  },
  {
    id: 'pro_monthly',
    name: 'Pro',
    tier: 'pro',
    price: 70,
    currency: 'usd',
    interval: 'month',
    popular: true,
    features: [
      'Up to 200 cases',
      'Advanced document analysis',
      'Premium AI assistance',
      'Priority support',
      '50GB storage',
      'Team collaboration'
    ]
  },
  {
    id: 'enterprise_monthly',
    name: 'Enterprise',
    tier: 'enterprise',
    price: 100,
    currency: 'usd',
    interval: 'month',
    features: [
      'Unlimited cases',
      'Custom integrations',
      'Advanced AI features',
      'Dedicated support',
      'Unlimited storage',
      'Advanced security',
      'Custom workflows'
    ]
  }
]

export const SUBSCRIPTION_LIMITS: Record<SubscriptionTier, SubscriptionLimits> = {
  plus: {
    maxCases: 50,
    maxDocuments: 500,
    maxUsers: 3,
    prioritySupport: false,
    advancedFeatures: false
  },
  pro: {
    maxCases: 200,
    maxDocuments: 2000,
    maxUsers: 10,
    prioritySupport: true,
    advancedFeatures: true
  },
  enterprise: {
    maxCases: -1, // Unlimited
    maxDocuments: -1, // Unlimited
    maxUsers: -1, // Unlimited
    prioritySupport: true,
    advancedFeatures: true
  }
}
