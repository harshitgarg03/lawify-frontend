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
            Usage Limit Reached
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
              <p className="text-text_color-secondary text-base leading-relaxed mb-4">
                You&apos;ve reached your usage limit. You cannot invoke any more tool calls, but
                your past data will still be visible.
              </p>

              <p className="text-text_color-secondary text-sm leading-relaxed mb-6">
                Here&apos;s your current usage:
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
                    className="bg-red-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(stats?.percentage || 0, 100)}%` }}
                  />
                </div>

                <div className="mt-2 text-xs text-text_color-secondary">
                  {stats?.remaining || 0} calls remaining
                </div>
              </div>

              <div className="text-sm text-text_color-secondary mb-4">
                To continue using advanced features, you can either upgrade to a paid plan or
                continue with limited access on the free plan.
              </div>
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
