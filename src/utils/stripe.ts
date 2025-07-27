import { loadStripe, Stripe } from '@stripe/stripe-js'
import type { SubscriptionTier } from '@models/subscription'

// Mock Stripe publishable key - replace with actual key from environment
const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'pk_test_mock_key'

let stripePromise: Promise<Stripe | null>

export const getStripe = () => {
  if (!stripePromise) {
    stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY)
  }
  return stripePromise
}

export const formatCurrency = (amount: number, currency = 'usd'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 0
  }).format(amount / 100) // Convert cents to dollars
}

export const getTierDisplayName = (tier: SubscriptionTier): string => {
  const displayNames = {
    plus: 'Plus',
    pro: 'Pro',
    enterprise: 'Enterprise'
  }
  return displayNames[tier]
}

export const getTierPrice = (tier: SubscriptionTier): number => {
  const prices = {
    plus: 3500, // $35.00 in cents
    pro: 7000, // $70.00 in cents
    enterprise: 10000 // $100.00 in cents
  }
  return prices[tier]
}

export const getTierColor = (tier: SubscriptionTier): string => {
  const colors = {
    plus: 'bg-blue-500',
    pro: 'bg-purple-500',
    enterprise: 'bg-gold-500'
  }
  return colors[tier]
}

export const validatePaymentForm = (formData: {
  email?: string
  name?: string
  cardComplete?: boolean
}): { isValid: boolean; errors: string[] } => {
  const errors: string[] = []

  if (!formData.email || !formData.email.includes('@')) {
    errors.push('Valid email is required')
  }

  if (!formData.name || formData.name.trim().length < 2) {
    errors.push('Name must be at least 2 characters')
  }

  if (!formData.cardComplete) {
    errors.push('Please complete your card information')
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

export const getSubscriptionStatus = (
  status: string,
  cancelAtPeriodEnd: boolean
): { text: string; color: string; bgColor: string } => {
  if (cancelAtPeriodEnd && status === 'active') {
    return {
      text: 'Canceling',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  }

  switch (status) {
    case 'active':
      return {
        text: 'Active',
        color: 'text-green-600',
        bgColor: 'bg-green-100'
      }
    case 'canceled':
      return {
        text: 'Canceled',
        color: 'text-red-600',
        bgColor: 'bg-red-100'
      }
    case 'past_due':
      return {
        text: 'Past Due',
        color: 'text-red-600',
        bgColor: 'bg-red-100'
      }
    case 'incomplete':
      return {
        text: 'Incomplete',
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-100'
      }
    case 'trialing':
      return {
        text: 'Trial',
        color: 'text-blue-600',
        bgColor: 'bg-blue-100'
      }
    case 'unpaid':
      return {
        text: 'Unpaid',
        color: 'text-red-600',
        bgColor: 'bg-red-100'
      }
    default:
      return {
        text: 'Unknown',
        color: 'text-gray-600',
        bgColor: 'bg-gray-100'
      }
  }
}

export const calculateDaysUntilRenewal = (currentPeriodEnd: string): number => {
  const endDate = new Date(currentPeriodEnd)
  const now = new Date()
  const diffTime = endDate.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return Math.max(0, diffDays)
}

export const isSubscriptionActive = (status: string, currentPeriodEnd: string): boolean => {
  if (status !== 'active') return false

  const endDate = new Date(currentPeriodEnd)
  const now = new Date()
  return endDate > now
}

// Real Stripe error handling utilities
export const handleStripeError = (error: unknown): string => {
  const stripeError = error as { type?: string; code?: string; message?: string }

  if (stripeError?.type === 'card_error') {
    switch (stripeError.code) {
      case 'card_declined':
        return 'Your card was declined. Please try a different payment method.'
      case 'insufficient_funds':
        return 'Your card has insufficient funds. Please try a different payment method.'
      case 'expired_card':
        return 'Your card has expired. Please use a different payment method.'
      case 'incorrect_cvc':
        return "Your card's security code is incorrect. Please try again."
      case 'processing_error':
        return 'An error occurred while processing your card. Please try again.'
      default:
        return (
          stripeError.message || 'Your card was declined. Please try a different payment method.'
        )
    }
  }

  if (stripeError?.type === 'validation_error') {
    return stripeError.message || 'Please check your payment information and try again.'
  }

  return stripeError?.message || 'An unexpected error occurred. Please try again.'
}
