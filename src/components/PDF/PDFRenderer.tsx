import React, { useState } from 'react'
import { FaSpinner, FaExclamationTriangle } from 'react-icons/fa'

interface PDFRendererProps {
  pdfUrl: string
}

const PDFRenderer: React.FC<PDFRendererProps> = ({ pdfUrl }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  const handleLoad = () => {
    setIsLoading(false)
    setHasError(false)
  }

  const handleError = () => {
    setIsLoading(false)
    setHasError(true)
  }

  if (hasError) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gray-50">
        <FaExclamationTriangle className="text-red-500 text-4xl mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load PDF</h3>
        <p className="text-gray-600 text-center max-w-md">
          The document could not be loaded. Please check your internet connection or try again
          later.
        </p>
        <button
          onClick={() => {
            setHasError(false)
            setIsLoading(true)
          }}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="relative w-full h-full">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
          <div className="flex flex-col items-center">
            <FaSpinner className="animate-spin text-blue-600 text-3xl mb-4" />
            <p className="text-gray-600">Loading document...</p>
          </div>
        </div>
      )}

      <iframe
        src={pdfUrl}
        className="w-full h-full border-0"
        title="PDF Document"
        onLoad={handleLoad}
        onError={handleError}
        style={{ minHeight: '500px' }}
      />
    </div>
  )
}

export default PDFRenderer
