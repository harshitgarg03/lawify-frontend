export type SubscriptionTier = 'PLUS' | 'PRO' | 'ENTERPRISE'

export type SubscriptionStatus =
  | 'ACTIVE'
  | 'CANCELED'
  | 'PAST_DUE'
  | 'INCOMPLETE'
  | 'TRIALING'
  | 'UNPAID'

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
  userId: string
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

export interface SetupIntent {
  id: string
  client_secret: string
  status:
    | 'requires_payment_method'
    | 'requires_confirmation'
    | 'requires_action'
    | 'processing'
    | 'succeeded'
    | 'canceled'
}

export interface CreatePaymentIntentRequest {
  tier: SubscriptionTier
  currency?: string
}

export interface CreateSubscriptionFromSetupIntentRequest {
  tier: SubscriptionTier
  setupIntentId: string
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

export interface CustomerPortalRequest {
  userId: string
  returnUrl: string
}

export interface CustomerPortalResponse {
  url: string
}

export interface ApiErrorResponse {
  message: string
  code: string
  details?: Record<string, any>
}

export interface StripeErrorResponse {
  message: string
  code: string
  stripeError: {
    type: string
    message: string
    code?: string
    decline_code?: string
    param?: string
  }
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'plus_monthly',
    name: 'Plus',
    tier: 'PLUS',
    price: 35,
    currency: 'usd',
    interval: 'month',
    features: [
      'Access to track and draft',
      'Upload documents (scanned / native)',
      'Basic document services',
      'Email support',
      'Cancel anytime'
    ]
  },
  {
    id: 'pro_monthly',
    name: 'Pro',
    tier: 'PRO',
    price: 70,
    currency: 'usd',
    interval: 'month',
    popular: true,
    features: [
      'Access to all products',
      'Unlimited documents',
      'Custom template support',
      'Notify support',
      'Cancel anytime'
    ]
  },
  {
    id: 'enterprise_monthly',
    name: 'Enterprise',
    tier: 'ENTERPRISE',
    price: 100,
    currency: 'usd',
    interval: 'month',
    features: [
      'Everything in Professional',
      'Custom solutions',
      'Role-based access control',
      'Usage metrics',
      'Cancel anytime'
    ]
  }
]

export const SUBSCRIPTION_LIMITS: Record<SubscriptionTier, SubscriptionLimits> = {
  PLUS: {
    maxCases: 50,
    maxDocuments: 500,
    maxUsers: 3,
    prioritySupport: false,
    advancedFeatures: false
  },
  PRO: {
    maxCases: 200,
    maxDocuments: 2000,
    maxUsers: 10,
    prioritySupport: true,
    advancedFeatures: true
  },
  ENTERPRISE: {
    maxCases: -1, // Unlimited
    maxDocuments: -1, // Unlimited
    maxUsers: -1, // Unlimited
    prioritySupport: true,
    advancedFeatures: true
  }
}
