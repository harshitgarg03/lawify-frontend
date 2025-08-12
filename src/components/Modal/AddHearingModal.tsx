import React, { useState, useEffect } from 'react'
import { FiX, FiCalendar, FiUser, FiFileText } from 'react-icons/fi'
import { useToast } from '@apideck/components'
import { createErrorToast, createSuccessToast } from '@helpers/toast'
import { createManualHistory } from '@api/manualHistory'
import { ApiError } from '@api/client'

interface AddHearingModalProps {
  isOpen: boolean
  onClose: () => void
  cnrNumber: string
  onHearingAdded?: () => void
}

const AddHearingModal: React.FC<AddHearingModalProps> = ({
  isOpen,
  onClose,
  cnrNumber,
  onHearingAdded
}) => {
  const { addToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    judge: '',
    business_date: '',
    hearing_date: '',
    purpose: ''
  })

  // Handle modal animation
  useEffect(() => {
    if (isOpen) {
      setShowModal(true)
    } else {
      const timer = setTimeout(() => {
        setShowModal(false)
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.judge || !formData.business_date || !formData.hearing_date || !formData.purpose) {
      createErrorToast(addToast, 'Please fill in all required fields')
      return
    }

    setLoading(true)

    try {
      await createManualHistory({
        cnr_number: cnrNumber,
        judge: formData.judge,
        business_date: formData.business_date,
        hearing_date: formData.hearing_date,
        purpose: formData.purpose,
        manual_entry: true
      })

      createSuccessToast(addToast, 'Hearing added successfully')

      // Reset form
      setFormData({
        judge: '',
        business_date: '',
        hearing_date: '',
        purpose: ''
      })

      // Callback to refresh data
      if (onHearingAdded) {
        onHearingAdded()
      }

      onClose()
    } catch (error) {
      console.error('❌ ADD HEARING FAILED:', {
        error: true,
        cnrNumber,
        judge: formData.judge,
        businessDate: formData.business_date,
        hearingDate: formData.hearing_date,
        purpose: formData.purpose ? 'Provided' : 'Missing',
        apiEndpoint: '/district-court-track/manual-history',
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
            createErrorToast(
              addToast,
              'Network error. Please check your connection and try again.'
            )
          }
        } else {
          createErrorToast(addToast, error.message || 'Failed to add hearing. Please try again.')
        }
      } else {
        createErrorToast(addToast, 'Failed to add hearing. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  if (!showModal) return null

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-all duration-300 ${
        isOpen ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Backdrop with animation */}
      <div
        className={`absolute inset-0 bg-black transition-opacity duration-300 ${
          isOpen ? 'bg-opacity-50' : 'bg-opacity-0'
        }`}
        onClick={onClose}
      />

      {/* Modal with slide and scale animation */}
      <div
        className={`relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto transform transition-all duration-300 ${
          isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Add New Hearing</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors rounded-lg p-1 hover:bg-gray-100"
            disabled={loading}
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-5">
            {/* Judge */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Judge <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.judge}
                  onChange={(e) => setFormData({ ...formData, judge: e.target.value })}
                  className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                  placeholder="Enter judge name"
                  required
                  disabled={loading}
                />
                <FiUser className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Business Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Business Date <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={formData.business_date}
                  onChange={(e) => setFormData({ ...formData, business_date: e.target.value })}
                  className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                  required
                  disabled={loading}
                />
                <FiCalendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Hearing Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hearing Date <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={formData.hearing_date}
                  onChange={(e) => setFormData({ ...formData, hearing_date: e.target.value })}
                  className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                  required
                  disabled={loading}
                />
                <FiCalendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Purpose */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purpose <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <textarea
                  value={formData.purpose}
                  onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors resize-none"
                  rows={4}
                  placeholder="Enter purpose of hearing..."
                  required
                  disabled={loading}
                />
                <FiFileText className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
              </div>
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
              className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Adding...
                </>
              ) : (
                'Add Hearing'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddHearingModal