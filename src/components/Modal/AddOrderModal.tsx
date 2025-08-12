import React, { useState } from 'react'
import { FiX, FiCalendar, FiFileText, FiUpload } from 'react-icons/fi'
import { useToast } from '@apideck/components'
import { createErrorToast, createSuccessToast } from '@helpers/toast'
import { createManualOrder } from '@api/manualOrder'
import { ApiError } from '@api/client'

interface AddOrderModalProps {
  isOpen: boolean
  onClose: () => void
  cnrNumber: string
  onOrderAdded?: () => void
}

const AddOrderModal: React.FC<AddOrderModalProps> = ({
  isOpen,
  onClose,
  cnrNumber,
  onOrderAdded
}) => {
  const { addToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    order_date: '',
    order_details: '',
    file: null as File | null
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.order_date || !formData.order_details) {
      createErrorToast(addToast, 'Please fill in all required fields')
      return
    }

    if (!formData.file) {
      createErrorToast(addToast, 'Please upload a PDF file')
      return
    }

    setLoading(true)

    try {
      await createManualOrder({
        cnr_number: cnrNumber,
        order_date: formData.order_date,
        order_details: formData.order_details,
        manual_entry: true,
        file: formData.file
      })

      createSuccessToast(addToast, 'Order added successfully')

      // Reset form
      setFormData({
        order_date: '',
        order_details: '',
        file: null
      })

      // Callback to refresh data
      if (onOrderAdded) {
        onOrderAdded()
      }

      onClose()
    } catch (error) {
      console.error('❌ ADD ORDER FAILED:', {
        error: true,
        cnrNumber,
        orderDate: formData.order_date,
        orderDetails: formData.order_details ? 'Provided' : 'Missing',
        fileName: formData.file?.name || 'No file selected',
        fileSize: formData.file?.size || 0,
        fileType: formData.file?.type || 'Unknown',
        apiEndpoint: '/district-court-track/manual-order',
        errorMessage: error instanceof Error ? error.message : String(error),
        errorDetails: error instanceof Error ? error.toString() : String(error),
        isApiError: error instanceof ApiError,
        statusCode: error instanceof ApiError ? error.status : 'Unknown'
      })

      // Show more specific error messages based on error type
      if (error instanceof ApiError) {
        if (error.isAuthError()) {
          createErrorToast(addToast, 'Authentication failed. Please sign in again.')
        } else if (error.isValidationError()) {
          createErrorToast(addToast, 'Invalid data provided. Please check your inputs.')
        } else if (error.isNetworkError()) {
          if (error.message.includes('timeout')) {
            createErrorToast(
              addToast,
              'Request timeout. The server is taking too long to respond. Please try again.'
            )


          } else {
            createErrorToast(addToast, 'Network error. Please check your connection and try again.')
          }
        } else {
          createErrorToast(addToast, error.message || 'Failed to add order. Please try again.')
        }
      } else {
        createErrorToast(addToast, 'Failed to add order. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.type !== 'application/pdf') {
        createErrorToast(addToast, 'Please upload a PDF file')
        return
      }
      if (file.size > 10 * 1024 * 1024) {
        // 10MB limit
        createErrorToast(addToast, 'File size must be less than 10MB')
        return
      }
      setFormData({ ...formData, file })
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Add New Order</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-5">
            {/* Order Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Order Date <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={formData.order_date}
                  onChange={(e) => setFormData({ ...formData, order_date: e.target.value })}
                  className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                  required
                  disabled={loading}
                />
                <FiCalendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Order Details */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Order Details <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <textarea
                  value={formData.order_details}
                  onChange={(e) => setFormData({ ...formData, order_details: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors resize-none"
                  rows={4}
                  placeholder="Enter order details..."
                  required
                  disabled={loading}
                />
                <FiFileText className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Order PDF <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="order-file-upload"
                  disabled={loading}
                />
                <label
                  htmlFor="order-file-upload"
                  className="flex items-center justify-center px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 transition-colors"
                >
                  <FiUpload className="w-5 h-5 mr-2 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {formData.file ? formData.file.name : 'Click to upload PDF (Required)'}
                  </span>
                </label>
                {formData.file && (
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, file: null })}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-red-500 hover:text-red-700"
                    disabled={loading}
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className="mt-1 text-xs text-gray-500">Max file size: 10MB</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? 'Adding...' : 'Add Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddOrderModal
