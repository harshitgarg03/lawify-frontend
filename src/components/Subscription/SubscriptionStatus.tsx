import React from 'react'
import {
  FiCalendar,
  FiCreditCard,
  FiSettings,
  FiStar,
  FiZap,
  FiAward,
  FiCheckCircle,
  FiAlertTriangle,
  FiXCircle,
  FiClock,
  FiArrowUp
} from 'react-icons/fi'
import type { UserSubscription } from '@models/subscription'
import { getTierDisplayName, getSubscriptionStatus, calculateDaysUntilRenewal } from '@utils/stripe'

interface SubscriptionStatusProps {
  subscription: UserSubscription
  onManageSubscription?: () => void
  onUpgrade?: () => void
  className?: string
}

export const SubscriptionStatus: React.FC<SubscriptionStatusProps> = ({
  subscription,
  onManageSubscription,
  onUpgrade,
  className = ''
}) => {
  const statusInfo = getSubscriptionStatus(subscription.status, subscription.cancelAtPeriodEnd)
  const daysUntilRenewal = calculateDaysUntilRenewal(subscription.currentPeriodEnd)
  const tierName = getTierDisplayName(subscription.tier)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'plus':
        return <FiStar className="w-6 h-6" />
      case 'pro':
        return <FiZap className="w-6 h-6" />
      case 'enterprise':
        return <FiAward className="w-6 h-6" />
      default:
        return <FiStar className="w-6 h-6" />
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <FiCheckCircle className="w-5 h-5 text-green-500" />
      case 'canceled':
      case 'past_due':
      case 'unpaid':
        return <FiXCircle className="w-5 h-5 text-red-500" />
      case 'trialing':
        return <FiClock className="w-5 h-5 text-blue-500" />
      default:
        return <FiAlertTriangle className="w-5 h-5 text-yellow-500" />
    }
  }

  const getTierGradient = (tier: string) => {
    switch (tier) {
      case 'plus':
        return 'from-blue-500 to-cyan-500'
      case 'pro':
        return 'from-purple-500 to-pink-500'
      case 'enterprise':
        return 'from-yellow-500 to-orange-500'
      default:
        return 'from-gray-500 to-gray-600'
    }
  }

  return (
    <div
      className={`bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden ${className}`}
    >
      {/* Header with gradient */}
      <div className={`bg-gradient-to-r ${getTierGradient(subscription.tier)} p-6`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-white">
              {getTierIcon(subscription.tier)}
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{tierName} Plan</h3>
              <div className="flex items-center gap-2 mt-1">
                {getStatusIcon(subscription.status)}
                <span className="text-white/90 text-sm font-medium">{statusInfo.text}</span>
                {subscription.cancelAtPeriodEnd && (
                  <span className="text-white/70 text-xs">
                    • Ends {formatDate(subscription.currentPeriodEnd)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {onManageSubscription && (
            <button
              onClick={onManageSubscription}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 rounded-xl transition-all duration-200 hover:scale-105"
            >
              <FiSettings className="w-4 h-4" />
              <span className="text-sm font-medium">Manage</span>
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6">
        {/* Plan details and upgrade */}
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Manage your subscription and billing preferences
          </div>

          {subscription.status === 'active' && subscription.tier !== 'enterprise' && onUpgrade && (
            <button
              onClick={onUpgrade}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-200 hover:scale-105 shadow-lg shadow-purple-500/25"
            >
              <FiArrowUp className="w-4 h-4" />
              <span className="text-sm font-medium">Upgrade Plan</span>
            </button>
          )}
        </div>

        {/* Billing cycle */}
        {subscription.status === 'active' && (
          <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
              <FiCalendar className="w-5 h-5 text-gray-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900 mb-1">
                {subscription.cancelAtPeriodEnd ? 'Subscription Ends' : 'Next Billing Date'}
              </h4>
              <div className="flex items-center gap-3">
                <p className="text-gray-700 font-medium">
                  {formatDate(subscription.currentPeriodEnd)}
                </p>
                {!subscription.cancelAtPeriodEnd && daysUntilRenewal > 0 && (
                  <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                    {daysUntilRenewal} days left
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Alerts and notifications */}
        <div className="space-y-4">
          {/* Cancellation notice */}
          {subscription.cancelAtPeriodEnd && (
            <div className="relative bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-xl p-5 overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-orange-400 to-red-400" />
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FiAlertTriangle className="w-5 h-5 text-orange-600" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-orange-900 mb-2">Subscription Ending</h4>
                  <p className="text-orange-800 text-sm leading-relaxed">
                    Your subscription will end on{' '}
                    <span className="font-medium">{formatDate(subscription.currentPeriodEnd)}</span>
                    . You&apos;ll continue to have access to all features until then.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Past due notice */}
          {subscription.status === 'past_due' && (
            <div className="relative bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-xl p-5 overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-red-400 to-pink-400" />
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FiXCircle className="w-5 h-5 text-red-600" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-red-900 mb-2">Payment Required</h4>
                  <p className="text-red-800 text-sm leading-relaxed mb-3">
                    Your payment failed. Please update your payment method to continue accessing all
                    features.
                  </p>
                  {onManageSubscription && (
                    <button
                      onClick={onManageSubscription}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
                    >
                      <FiCreditCard className="w-4 h-4" />
                      Update Payment Method
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
