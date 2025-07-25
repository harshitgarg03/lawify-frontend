import React, { useState } from 'react'
import { PricingCard } from './PricingCard'
import { SUBSCRIPTION_PLANS } from '@models/subscription'
import type { SubscriptionTier } from '@models/subscription'

interface PricingTiersProps {
  currentTier?: SubscriptionTier | null
  onSelectPlan: (planId: string) => void
  loading?: boolean
  className?: string
}

export const PricingTiers: React.FC<PricingTiersProps> = ({
  currentTier,
  onSelectPlan,
  loading = false,
  className = ''
}) => {
  const [processingPlan, setProcessingPlan] = useState<string | null>(null)

  const handleSelectPlan = async (planId: string) => {
    setProcessingPlan(planId)
    try {
      await onSelectPlan(planId)
    } finally {
      setProcessingPlan(null)
    }
  }

  return (
    <div className={`py-12 ${className}`}>
      {/* Header */}
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Plan</h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Select the perfect plan for your legal practice. Upgrade or downgrade at any time.
        </p>
      </div>

      {/* Pricing cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isCurrentPlan = currentTier === plan.tier
          const isProcessing = processingPlan === plan.id || loading

          return (
            <PricingCard
              key={plan.id}
              plan={plan}
              isCurrentPlan={isCurrentPlan}
              onSelectPlan={handleSelectPlan}
              loading={isProcessing}
              className={`
                ${plan.popular ? 'transform scale-105' : ''}
                transition-transform duration-200
              `}
            />
          )
        })}
      </div>

      {/* FAQ or additional info */}
      <div className="mt-16 text-center">
        <div className="max-w-3xl mx-auto">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Frequently Asked Questions</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Can I change plans anytime?</h4>
              <p className="text-gray-600 text-sm">
                Yes, you can upgrade or downgrade your plan at any time. Changes take effect
                immediately.
              </p>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">
                What payment methods do you accept?
              </h4>
              <p className="text-gray-600 text-sm">
                We accept all major credit cards including Visa, MasterCard, and American Express.
              </p>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Is there a free trial?</h4>
              <p className="text-gray-600 text-sm">
                All new users get a 14-day free trial with full access to Pro features.
              </p>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Can I cancel anytime?</h4>
              <p className="text-gray-600 text-sm">
                Yes, you can cancel your subscription at any time. No cancellation fees.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
