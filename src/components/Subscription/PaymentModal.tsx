import React from 'react'
import { FiX } from 'react-icons/fi'
import { PaymentForm } from './PaymentForm'
import type { SubscriptionPlan } from '@models/subscription'

interface PaymentModalProps {
  isOpen: boolean
  plan: SubscriptionPlan | null
  clientSecret: string | null
  onSuccess: (subscriptionId: string) => void
  onError: (error: string) => void
  onClose: () => void
  loading?: boolean
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  plan,
  clientSecret,
  onSuccess,
  onError,
  onClose,
  loading = false
}) => {
  if (!isOpen || !plan || !clientSecret) {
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
      <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors z-10"
          disabled={loading}
        >
          <FiX className="w-5 h-5" />
        </button>

        {/* Payment form */}
        <div className="p-6">
          <PaymentForm
            plan={plan}
            clientSecret={clientSecret}
            onSuccess={onSuccess}
            onError={onError}
            onCancel={onClose}
            loading={loading}
          />
        </div>
      </div>
    </div>
  )
}
