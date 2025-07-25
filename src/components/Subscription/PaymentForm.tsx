import React, { useState } from 'react'
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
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

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4'
        }
      },
      invalid: {
        color: '#9e2146'
      }
    }
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-lg">
      {/* Header */}
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Subscribe to {plan.name}</h3>
        <p className="text-gray-600">
          ${plan.price}/{plan.interval}
        </p>
      </div>

      {/* Payment form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            value={formData.email}
            onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="your@email.com"
            disabled={processing || loading}
          />
        </div>

        {/* Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Full Name
          </label>
          <input
            type="text"
            id="name"
            value={formData.name}
            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="John Doe"
            disabled={processing || loading}
          />
        </div>

        {/* Card Element */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Card Information</label>
          <div className="p-3 border border-gray-300 rounded-md">
            <CardElement options={cardElementOptions} onChange={handleCardChange} />
          </div>
        </div>

        {/* Errors */}
        {errors.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3">
            <div className="text-sm text-red-700">
              {errors.map((error, index) => (
                <div key={index}>{error}</div>
              ))}
            </div>
          </div>
        )}

        {/* Security notice */}
        <div className="text-xs text-gray-500 text-center">
          <p>
            🔒 Your payment information is secure and encrypted. We never store your card details.
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:opacity-50"
            disabled={processing || loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={processing || loading || !stripe}
          >
            {processing || loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Processing...
              </div>
            ) : (
              `Subscribe for $${plan.price}/${plan.interval}`
            )}
          </button>
        </div>
      </form>

      {/* Terms */}
      <div className="mt-4 text-xs text-gray-500 text-center">
        <p>
          By subscribing, you agree to our{' '}
          <a href="/terms" className="text-purple-600 hover:underline">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="/privacy" className="text-purple-600 hover:underline">
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </div>
  )
}
