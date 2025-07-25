import React from 'react'
import { FiCalendar, FiCreditCard, FiSettings } from 'react-icons/fi'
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

  return (
    <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Current Subscription</h3>
          <p className="text-gray-600">Manage your subscription and billing</p>
        </div>

        {onManageSubscription && (
          <button
            onClick={onManageSubscription}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
          >
            <FiSettings className="w-4 h-4" />
            Manage
          </button>
        )}
      </div>

      {/* Subscription details */}
      <div className="space-y-4">
        {/* Plan and status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FiCreditCard className="w-5 h-5 text-gray-400" />
            <div>
              <p className="font-medium text-gray-900">{tierName} Plan</p>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={`
                  inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                  ${statusInfo.color} ${statusInfo.bgColor}
                `}
                >
                  {statusInfo.text}
                </span>
                {subscription.cancelAtPeriodEnd && (
                  <span className="text-xs text-gray-500">
                    (Ends {formatDate(subscription.currentPeriodEnd)})
                  </span>
                )}
              </div>
            </div>
          </div>

          {subscription.status === 'active' && subscription.tier !== 'enterprise' && onUpgrade && (
            <button
              onClick={onUpgrade}
              className="px-3 py-1 text-sm bg-purple-500 text-white rounded-md hover:bg-purple-600 transition-colors"
            >
              Upgrade
            </button>
          )}
        </div>

        {/* Billing cycle */}
        {subscription.status === 'active' && (
          <div className="flex items-center gap-3">
            <FiCalendar className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-gray-900">
                {subscription.cancelAtPeriodEnd ? 'Subscription ends' : 'Next billing date'}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-sm text-gray-600">{formatDate(subscription.currentPeriodEnd)}</p>
                {!subscription.cancelAtPeriodEnd && daysUntilRenewal > 0 && (
                  <span className="text-xs text-gray-500">({daysUntilRenewal} days)</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Cancellation notice */}
        {subscription.cancelAtPeriodEnd && (
          <div className="bg-orange-50 border border-orange-200 rounded-md p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-2 h-2 bg-orange-400 rounded-full mt-2"></div>
              </div>
              <div>
                <p className="text-sm font-medium text-orange-800">Subscription Ending</p>
                <p className="text-sm text-orange-700 mt-1">
                  Your subscription will end on {formatDate(subscription.currentPeriodEnd)}.
                  You&apos;ll still have access to all features until then.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Past due notice */}
        {subscription.status === 'past_due' && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-2 h-2 bg-red-400 rounded-full mt-2"></div>
              </div>
              <div>
                <p className="text-sm font-medium text-red-800">Payment Required</p>
                <p className="text-sm text-red-700 mt-1">
                  Your payment failed. Please update your payment method to continue using all
                  features.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
