import React from 'react'
import { FiCheck, FiStar, FiZap, FiAward } from 'react-icons/fi'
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
    return `Get ${plan.name}`
  }

  const getTierIcon = () => {
    switch (plan.tier) {
      case 'PLUS':
        return <FiStar className="w-6 h-6" />
      case 'PRO':
        return <FiZap className="w-6 h-6" />
      case 'ENTERPRISE':
        return <FiAward className="w-6 h-6" />
      default:
        return <FiStar className="w-6 h-6" />
    }
  }

  const getCardStyles = () => {
    if (plan.popular) {
      return 'bg-gradient-to-br from-purple-50 via-white to-purple-50 border-2 border-purple-200 shadow-xl shadow-purple-100/50 scale-105 z-10'
    }
    if (isCurrentPlan) {
      return 'bg-gradient-to-br from-green-50 via-white to-green-50 border-2 border-green-200 shadow-lg'
    }
    return 'bg-white border border-gray-200 shadow-lg hover:shadow-xl'
  }

  const getHeaderStyles = () => {
    if (plan.popular) return 'text-purple-600'
    if (isCurrentPlan) return 'text-green-600'
    return 'text-gray-700'
  }

  const getButtonStyles = () => {
    if (isCurrentPlan) {
      return 'bg-green-100 text-green-700 border-green-200 cursor-default'
    }
    if (plan.popular) {
      return 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/40 hover:from-purple-700 hover:to-purple-800'
    }
    return 'bg-gray-900 text-white hover:bg-gray-800 shadow-lg hover:shadow-xl'
  }

  return (
    <div
      className={`
        relative rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1
        ${getCardStyles()}
        ${className}
      `}
    >
      {/* Popular badge */}
      {plan.popular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-2 rounded-full text-sm font-semibold flex items-center gap-2 shadow-lg">
            <FiStar className="w-4 h-4" />
            Most Popular
          </div>
        </div>
      )}

      {/* Current plan badge */}
      {isCurrentPlan && (
        <div className="absolute -top-4 right-6">
          <div className="bg-gradient-to-r from-green-600 to-green-700 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
            Active
          </div>
        </div>
      )}

      {/* Plan icon and header */}
      <div className="text-center mb-8">
        <div
          className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 ${getHeaderStyles()}`}
        >
          <div
            className={`p-3 rounded-xl ${
              plan.popular ? 'bg-purple-100' : isCurrentPlan ? 'bg-green-100' : 'bg-gray-100'
            }`}
          >
            {getTierIcon()}
          </div>
        </div>

        <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>

        <div className="flex items-baseline justify-center gap-1 mb-4">
          <span className="text-5xl font-bold text-gray-900">
            {formatCurrency(plan.price * 100)}
          </span>
          <span className="text-lg text-gray-500 font-medium">/{plan.interval}</span>
        </div>

        <p className="text-gray-600 text-sm">
          {plan.tier === 'PLUS' && 'Perfect for small firms getting started'}
          {plan.tier === 'PRO' && 'Ideal for growing legal practices'}
          {plan.tier === 'ENTERPRISE' && 'Complete solution for large firms'}
        </p>
      </div>

      {/* Features list */}
      <div className="mb-8">
        <ul className="space-y-4">
          {plan.features.map((feature, index) => (
            <li key={index} className="flex items-start gap-3">
              <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center mt-0.5">
                <FiCheck className="w-3 h-3 text-green-600" />
              </div>
              <span className="text-gray-700 text-sm leading-relaxed">{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Select button */}
      <button
        onClick={handleSelectPlan}
        disabled={isCurrentPlan || loading}
        className={`
          w-full py-4 px-6 rounded-xl font-semibold text-sm transition-all duration-200
          ${getButtonStyles()}
          ${
            isCurrentPlan || loading
              ? 'cursor-not-allowed opacity-75'
              : 'transform hover:scale-[1.02] active:scale-[0.98]'
          }
        `}
      >
        {loading && (
          <div className="flex items-center justify-center gap-2">
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
            Processing...
          </div>
        )}
        {!loading && getButtonText()}
      </button>

      {/* Additional info for popular plan */}
      {plan.popular && (
        <div className="mt-4 text-center">
          <p className="text-xs text-purple-600 font-medium">⚡ Save 20% compared to Plus</p>
        </div>
      )}
    </div>
  )
}
