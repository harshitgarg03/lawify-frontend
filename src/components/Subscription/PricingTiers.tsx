import React, { useState } from 'react'
import { FiCheck, FiHelpCircle, FiCreditCard, FiRefreshCw, FiClock, FiX } from 'react-icons/fi'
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
    <div className={`relative ${className}`}>
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-50/50 to-white rounded-xl pointer-events-none" />

      <div className="relative py-16 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-100 to-blue-100 mb-8">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600" />
          </div>

          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
            Choose Your{' '}
            <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Perfect Plan
            </span>
          </h2>

          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Empower your legal practice with AI-driven case management.
            <br className="hidden sm:block" />
            Flexible plans that grow with your firm. Switch anytime.
          </p>

          {/* Trust indicators */}
          <div className="flex items-center justify-center gap-6 mt-8 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <FiCheck className="w-4 h-4 text-green-500" />
              <span>14-day free trial</span>
            </div>
            <div className="flex items-center gap-2">
              <FiX className="w-4 h-4 text-green-500" />
              <span>No setup fees</span>
            </div>
            <div className="flex items-center gap-2">
              <FiRefreshCw className="w-4 h-4 text-green-500" />
              <span>Cancel anytime</span>
            </div>
          </div>
        </div>

        {/* Pricing cards */}
        <div className="relative max-w-7xl mx-auto mt-24">
          {/* Background glow for popular plan */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-80 h-80 bg-gradient-to-r from-purple-300/20 to-blue-300/20 rounded-full blur-3xl" />
          </div>

          <div className="relative grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-6 items-start">
            {SUBSCRIPTION_PLANS.map((plan, index) => {
              const isCurrentPlan = currentTier === plan.tier
              const isProcessing = processingPlan === plan.id || loading

              return (
                <div
                  key={plan.id}
                  className={`
                    transform transition-all duration-300
                    ${plan.popular ? 'lg:scale-105 lg:-mt-4' : ''}
                    ${index === 0 ? 'lg:translate-y-4' : ''}
                    ${index === 2 ? 'lg:translate-y-4' : ''}
                  `}
                  style={{
                    animationDelay: `${index * 100}ms`
                  }}
                >
                  <PricingCard
                    plan={plan}
                    isCurrentPlan={isCurrentPlan}
                    onSelectPlan={handleSelectPlan}
                    loading={isProcessing}
                  />
                </div>
              )
            })}
          </div>
        </div>

        {/* Features comparison hint */}
        <div className="mt-16 text-center">
          <p className="text-gray-500 text-sm">
            Need help choosing? Compare all features and find the perfect fit for your practice.
          </p>
        </div>

        {/* FAQ Section */}
        <div className="mt-24">
          <div className="max-w-4xl mx-auto">
            {/* FAQ Header */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-purple-100 mb-6">
                <FiHelpCircle className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h3>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Everything you need to know about our pricing and plans.
              </p>
            </div>

            {/* FAQ Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                {
                  icon: <FiRefreshCw className="w-5 h-5 text-blue-600" />,
                  question: 'Can I change plans anytime?',
                  answer:
                    'Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately and we&apos;ll prorate any differences.'
                },
                {
                  icon: <FiCreditCard className="w-5 h-5 text-green-600" />,
                  question: 'What payment methods do you accept?',
                  answer:
                    'We accept all major credit cards including Visa, MasterCard, American Express, and Discover. All payments are processed securely.'
                },
                {
                  icon: <FiClock className="w-5 h-5 text-purple-600" />,
                  question: 'Is there a free trial?',
                  answer:
                    'All new users get a 14-day free trial with full access to Pro features. No credit card required to start your trial.'
                },
                {
                  icon: <FiX className="w-5 h-5 text-red-600" />,
                  question: 'Can I cancel anytime?',
                  answer:
                    'Yes, you can cancel your subscription at any time with no cancellation fees. Your access continues until the end of your billing period.'
                }
              ].map((faq, index) => (
                <div
                  key={index}
                  className="group bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200 transition-all duration-200"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gray-50 group-hover:bg-gray-100 flex items-center justify-center transition-colors">
                      {faq.icon}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2 group-hover:text-gray-800 transition-colors">
                        {faq.question}
                      </h4>
                      <p className="text-gray-600 text-sm leading-relaxed">{faq.answer}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Contact support */}
            <div className="mt-12 text-center">
              <div className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-full border border-gray-200">
                <span className="text-gray-600 text-sm">Still have questions?</span>
                <a
                  href="mailto:support@lawify.com"
                  className="text-blue-600 hover:text-blue-700 font-medium text-sm transition-colors"
                >
                  Contact our team
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
