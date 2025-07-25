import React, { useState } from 'react'
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import {
  FiLock,
  FiShield,
  FiCreditCard,
  FiCheck,
  FiX,
  FiStar,
  FiZap,
  FiAward
} from 'react-icons/fi'
import { validatePaymentForm } from '@utils/stripe'
import type { SubscriptionPlan } from '@models/subscription'

interface PaymentFormProps {
  plan: SubscriptionPlan
  clientSecret: string
  onSuccess: (subscriptionId: string) => void
  onError: (error: string) => void
  onCancel: () => void
  loading?: boolean
}

export const PaymentForm: React.FC<PaymentFormProps> = ({
  plan,
  clientSecret,
  onSuccess,
  onError,
  onCancel,
  loading = false
}) => {
  const stripe = useStripe()
  const elements = useElements()

  const [formData, setFormData] = useState({
    email: '',
    name: '',
    cardComplete: false
  })
  const [processing, setProcessing] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  const handleCardChange = (event: { complete: boolean; error?: { message: string } }) => {
    setFormData((prev) => ({
      ...prev,
      cardComplete: event.complete
    }))

    if (event.error) {
      setErrors([event.error.message])
    } else {
      setErrors([])
    }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!stripe || !elements) {
      onError('Stripe not loaded. Please refresh and try again.')
      return
    }

    // Validate form
    const validation = validatePaymentForm(formData)
    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    setProcessing(true)
    setErrors([])

    try {
      const cardElement = elements.getElement(CardElement)
      if (!cardElement) {
        throw new Error('Card element not found')
      }

      // Confirm payment
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: formData.name,
            email: formData.email
          }
        }
      })

      if (error) {
        onError(error.message || 'Payment failed')
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Mock subscription creation for demo
        const mockSubscriptionId = `sub_${Date.now()}`
        onSuccess(mockSubscriptionId)
      }
    } catch (err) {
      onError('An unexpected error occurred. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  const getTierIcon = () => {
    switch (plan.tier) {
      case 'plus':
        return <FiStar className="w-5 h-5" />
      case 'pro':
        return <FiZap className="w-5 h-5" />
      case 'enterprise':
        return <FiAward className="w-5 h-5" />
      default:
        return <FiStar className="w-5 h-5" />
    }
  }

  const getTierColor = () => {
    switch (plan.tier) {
      case 'plus':
        return 'from-blue-600 to-cyan-600'
      case 'pro':
        return 'from-purple-600 to-pink-600'
      case 'enterprise':
        return 'from-yellow-600 to-orange-600'
      default:
        return 'from-gray-600 to-gray-700'
    }
  }

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#1f2937',
        fontFamily: '"Inter", system-ui, sans-serif',
        fontSmoothing: 'antialiased',
        '::placeholder': {
          color: '#9ca3af'
        },
        iconColor: '#6b7280'
      },
      invalid: {
        color: '#ef4444',
        iconColor: '#ef4444'
      },
      complete: {
        color: '#059669',
        iconColor: '#059669'
      }
    },
    hidePostalCode: false
  }

  return (
    <div className="max-w-lg mx-auto">
      {/* Main Card */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        {/* Header with gradient */}
        <div className={`bg-gradient-to-r ${getTierColor()} p-6 text-white`}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
              {getTierIcon()}
            </div>
            <div>
              <h3 className="text-xl font-bold">{plan.name} Plan</h3>
              <p className="text-white/90 text-sm">Complete your subscription</p>
            </div>
          </div>

          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold">${plan.price}</span>
            <span className="text-white/80">/{plan.interval}</span>
          </div>
        </div>

        {/* Form Content */}
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-bold text-blue-600">
                  1
                </div>
                Personal Information
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Email */}
                <div className="sm:col-span-2">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      id="email"
                      value={formData.email}
                      onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                      placeholder="your@email.com"
                      disabled={processing || loading}
                    />
                  </div>
                </div>

                {/* Name */}
                <div className="sm:col-span-2">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                    placeholder="John Doe"
                    disabled={processing || loading}
                  />
                </div>
              </div>
            </div>

            {/* Payment Information */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center text-xs font-bold text-purple-600">
                  2
                </div>
                Payment Information
              </h4>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Card Details</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10">
                    <FiCreditCard className="w-5 h-5 text-gray-400" />
                  </div>
                  <div className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-purple-500 focus-within:border-transparent transition-all duration-200 bg-gray-50 focus-within:bg-white">
                    <CardElement options={cardElementOptions} onChange={handleCardChange} />
                  </div>
                </div>
              </div>
            </div>

            {/* Errors */}
            {errors.length > 0 && (
              <div className="bg-red-50 border-l-4 border-red-400 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <FiX className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-red-800 mb-1">
                      Please fix the following:
                    </h4>
                    <div className="text-sm text-red-700 space-y-1">
                      {errors.map((error, index) => (
                        <div key={index}>• {error}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Security Notice */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FiShield className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-green-800 mb-1">Secure Payment</h4>
                  <p className="text-sm text-green-700">
                    Your payment information is encrypted and secure. We never store your card
                    details.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 disabled:opacity-50 font-medium transition-all duration-200 hover:border-gray-400"
                disabled={processing || loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className={`flex-1 px-6 py-3 bg-gradient-to-r ${getTierColor()} text-white rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed font-semibold transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]`}
                disabled={processing || loading || !stripe || !formData.cardComplete}
              >
                {processing || loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <FiLock className="w-4 h-4" />
                    <span>
                      Subscribe for ${plan.price}/{plan.interval}
                    </span>
                  </div>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Trust Indicators */}
      <div className="mt-6 text-center space-y-4">
        {/* Security badges */}
        <div className="flex items-center justify-center gap-6 text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <FiShield className="w-4 h-4" />
            <span>SSL Encrypted</span>
          </div>
          <div className="flex items-center gap-1">
            <FiCheck className="w-4 h-4" />
            <span>PCI Compliant</span>
          </div>
          <div className="flex items-center gap-1">
            <FiLock className="w-4 h-4" />
            <span>Secure Payments</span>
          </div>
        </div>

        {/* Terms */}
        <p className="text-xs text-gray-500 max-w-md mx-auto">
          By subscribing, you agree to our{' '}
          <a
            href="/terms"
            className="text-purple-600 hover:text-purple-700 underline transition-colors"
          >
            Terms of Service
          </a>{' '}
          and{' '}
          <a
            href="/privacy"
            className="text-purple-600 hover:text-purple-700 underline transition-colors"
          >
            Privacy Policy
          </a>
          . Cancel anytime.
        </p>
      </div>
    </div>
  )
}
