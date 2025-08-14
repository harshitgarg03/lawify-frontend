import React from 'react'
import { FaXmark } from 'react-icons/fa6'
import { RootState, useAppDispatch, useAppSelector } from '@redux/store'
import { hideUsageLimitModal, selectShowUsageLimitModal } from '@redux/slices/modalSlice'
import { useUsageStats } from '@api/usage'
import IconButton from '@components/Button/IconButton'
import Button from '@components/Button/Button'
import { useSelector } from 'react-redux'
import { useRouter } from 'next/router'

const UsageLimitModal: React.FC = () => {
  const { clerkUserId } = useSelector((state: RootState) => state.user)
  const dispatch = useAppDispatch()
  const router = useRouter()
  const isOpen = useAppSelector(selectShowUsageLimitModal)
  const { usage, stats, isLoading } = useUsageStats(clerkUserId)

  const handleClose = () => {
    dispatch(hideUsageLimitModal())
  }

  const handleUpgrade = () => {
    handleClose()
    router.push('/pricing')
  }

  const handleContinue = () => {
    handleClose()
  }

  if (!isOpen) return null

  // Dynamic content based on usage status
  const getModalTitle = () => {
    if (!stats) return 'Usage Information'
    if (stats.isAtLimit) return 'Usage Limit Reached'
    if (stats.isNearLimit) return 'Usage Limit Warning'
    return 'Usage Information'
  }

  const getMainMessage = () => {
    if (!stats) return 'Loading your usage information...'
    if (stats.isAtLimit) {
      return "You've reached your usage limit and cannot make any more tool calls. Your past data will remain accessible."
    }
    if (stats.isNearLimit) {
      return `You're approaching your usage limit with only ${stats.remaining} calls remaining. Consider upgrading to continue without interruption.`
    }
    return `You have ${stats.remaining} calls remaining out of your ${
      usage?.toolCallsLimit || 0
    } call limit.`
  }

  const getBottomMessage = () => {
    if (!stats) return ''
    if (stats.isAtLimit) {
      return 'Upgrade to a paid plan to continue using advanced features, or continue with limited access on the free plan.'
    }
    if (stats.isNearLimit) {
      return 'Upgrade now to avoid any service interruption when you reach your limit.'
    }
    return 'Upgrade to a paid plan for unlimited access to all features.'
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 transform transition-all"
        role="dialog"
        aria-modal="true"
        aria-labelledby="usage-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border_color-primary/50">
          <h3 id="usage-modal-title" className="text-lg font-semibold text-text_color-primary">
            {getModalTitle()}
          </h3>
          <IconButton
            icon={<FaXmark />}
            onClick={handleClose}
            size={4}
            overrideStyle="hover:text-gray-600 transition-colors"
          />
        </div>

        {/* Content */}
        <div className="px-6 py-6">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-4 text-text_color-secondary">Loading usage data...</p>
            </div>
          ) : (
            <>
              <p className="text-text_color-secondary text-base leading-relaxed mb-6">
                {getMainMessage()}
              </p>

              {/* Usage Statistics */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-text_color-secondary">
                    Tool Calls Used
                  </span>
                  <span className="text-sm font-semibold text-text_color-primary">
                    {usage?.toolCallsUsed || 0} / {usage?.toolCallsLimit || 0}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      stats?.isAtLimit
                        ? 'bg-red-500'
                        : stats?.isNearLimit
                        ? 'bg-yellow-500'
                        : 'bg-blue-500'
                    }`}
                    style={{ width: `${Math.min(stats?.percentage || 0, 100)}%` }}
                  />
                </div>

                <div className="mt-2 text-xs text-text_color-secondary">
                  {stats?.remaining || 0} calls remaining
                </div>
              </div>

              <div className="text-sm text-text_color-secondary mb-4">{getBottomMessage()}</div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-border_color-primary/50">
          <Button
            text="Continue Free"
            onClick={handleContinue}
            bg="white"
            overrideStyle="hover:bg-gray-50 transition-colors text-sm"
          />
          <Button
            text="Upgrade Plan"
            onClick={handleUpgrade}
            bg="black"
            overrideStyle="hover:bg-gray-800 transition-colors text-sm"
          />
        </div>
      </div>
    </div>
  )
}

export default UsageLimitModal
