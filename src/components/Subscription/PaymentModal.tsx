import React from 'react'
import { PaymentForm } from './PaymentForm'
import type { SubscriptionPlan } from '@models/subscription'

interface PaymentModalProps {
  isOpen: boolean
  plan: SubscriptionPlan | null
  onSuccess: (subscriptionId: string) => void
  onError: (error: string) => void
  onClose: () => void
  loading?: boolean
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  plan,
  onSuccess,
  onError,
  onClose,
  loading = false
}) => {
  if (!isOpen || !plan) {
    return null
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div className="relative bg-white rounded-lg shadow-xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
        {/* Payment form */}
        <div className="p-6">
          <PaymentForm
            plan={plan}
            onSuccess={onSuccess}
            onError={onError}
            onCancel={onClose}
            loading={loading}
            onClose={onClose}
          />
        </div>
      </div>
    </div>
  )
}
