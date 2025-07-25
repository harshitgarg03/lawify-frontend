import React from 'react'
import { FiCheck, FiStar } from 'react-icons/fi'
import Button from '@components/Button/Button'
import type { SubscriptionPlan } from '@models/subscription'
import { formatCurrency } from '@utils/stripe'

interface PricingCardProps {
  plan: SubscriptionPlan
  isCurrentPlan?: boolean
  onSelectPlan: (planId: string) => void
  loading?: boolean
  className?: string
}

export const PricingCard: React.FC<PricingCardProps> = ({
  plan,
  isCurrentPlan = false,
  onSelectPlan,
  loading = false,
  className = ''
}) => {
  const handleSelectPlan = () => {
    if (!isCurrentPlan && !loading) {
      onSelectPlan(plan.id)
    }
  }

  const getButtonText = () => {
    if (isCurrentPlan) return 'Current Plan'
    if (loading) return 'Processing...'
    return 'Select Plan'
  }

  return (
    <div
      className={`
      relative bg-white rounded-lg shadow-lg border-2 p-6 
      ${plan.popular ? 'border-purple-500' : 'border-gray-200'}
      ${isCurrentPlan ? 'ring-2 ring-green-500' : ''}
      ${className}
    `}
    >
      {/* Popular badge */}
      {plan.popular && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <div className="bg-purple-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
            <FiStar className="w-3 h-3" />
            Most Popular
          </div>
        </div>
      )}

      {/* Current plan badge */}
      {isCurrentPlan && (
        <div className="absolute -top-3 right-4">
          <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
            Current
          </div>
        </div>
      )}

      {/* Plan header */}
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
        <div className="flex items-baseline justify-center gap-1">
          <span className="text-4xl font-bold text-gray-900">
            {formatCurrency(plan.price * 100)}
          </span>
          <span className="text-gray-600">/{plan.interval}</span>
        </div>
      </div>

      {/* Features list */}
      <div className="mb-8">
        <ul className="space-y-3">
          {plan.features.map((feature, index) => (
            <li key={index} className="flex items-start gap-3">
              <FiCheck className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <span className="text-gray-700 text-sm">{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Select button */}
      <Button
        onClick={handleSelectPlan}
        disabled={isCurrentPlan || loading}
        bg={plan.popular ? 'black' : 'white'}
        text={getButtonText()}
        overrideStyle="w-full"
      />
    </div>
  )
}
