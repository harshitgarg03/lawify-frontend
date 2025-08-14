import React from 'react'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { hideContentModal, selectContentModal } from '@redux/slices/modalSlice'
import MarkdownRenderer from '@components/Text/MarkdownRenderer'

const ContentModal: React.FC = () => {
  const dispatch = useAppDispatch()
  const { isOpen, data } = useAppSelector(selectContentModal)

  const handleClose = () => {
    dispatch(hideContentModal())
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
        className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] mx-4 transform transition-all overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="content-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 id="content-modal-title" className="text-lg font-semibold text-gray-900">
            {data.title}
          </h3>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <svg
              className="w-5 h-5 text-gray-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-4 max-h-96 overflow-y-auto">
          <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
            <MarkdownRenderer markdownContent={data.content} />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end px-6 py-4 border-t border-gray-200">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default ContentModal
