import React, { useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { hideContentModal, selectContentModal } from '@redux/slices/modalSlice'
import MarkdownRenderer from '@components/Text/MarkdownRenderer'

const ContentSidePanel: React.FC = () => {
  const dispatch = useAppDispatch()
  const { isOpen, data } = useAppSelector(selectContentModal)

  const handleClose = useCallback(() => {
    dispatch(hideContentModal())
    // Remove focus from any active element to prevent focus rings
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }
  }, [dispatch])

  // Keyboard support for ESC key
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        handleClose()
      }
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', handleKeyDown)
      return () => window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, handleClose])

  return (
    <>
      {/* Backdrop - only visible when panel is open */}
      <div
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm transition-opacity duration-300 z-40 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Side Panel */}
      <div
        className={`fixed top-0 right-0 h-full bg-white shadow-2xl transform transition-transform duration-300 ease-out z-50 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        } w-full sm:w-[85%] md:w-[75%] lg:w-[60%] xl:w-[55%]`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="content-panel-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50/50">
          <h3
            id="content-panel-title"
            className="text-lg font-semibold text-gray-900 truncate pr-4"
          >
            {data.title}
          </h3>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
            aria-label="Close panel"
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
        <div className="h-full pb-24 overflow-y-auto">
          <div className="px-6 py-6">
            <div className="prose prose-gray max-w-none text-gray-700 leading-relaxed">
              <MarkdownRenderer markdownContent={data.content} />
            </div>
          </div>
        </div>

        {/* Footer - Fixed at bottom */}
        <div className="absolute bottom-0 left-0 right-0 flex justify-between items-center px-6 py-4 border-t border-gray-200 bg-white/95 backdrop-blur-sm">
          <div className="text-sm text-gray-500">
            Press{' '}
            <kbd className="px-1.5 py-0.5 text-xs bg-gray-100 border border-gray-300 rounded">
              Esc
            </kbd>{' '}
            to close
          </div>
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </>
  )
}

export default ContentSidePanel
