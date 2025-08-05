import React, { useState } from 'react'
import { FaSpinner, FaExclamationTriangle, FaDownload } from 'react-icons/fa'
import { downloadPDF } from '@utils/pdfHelpers'

interface PDFRendererProps {
  pdfUrl: string
  orderNumber: string
  orderDate: string
}

const PDFRenderer: React.FC<PDFRendererProps> = ({ pdfUrl, orderNumber }) => {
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

  const handleDownload = async () => {
    try {
      await downloadPDF(pdfUrl, orderNumber)
    } catch (error) {
      console.error('Download failed:', error)
    }
  }

  const handleRetry = () => {
    setHasError(false)
    setIsLoading(true)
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
          onClick={handleRetry}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    )
  }

  // Create a Google Docs viewer URL to prevent auto-download
  const viewerUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(pdfUrl)}&embedded=true`

  return (
    <div className="flex flex-col h-full">
      {/* PDF Controls */}
      <div className="flex items-center justify-between gap-4 p-4 bg-gray-50 border-b">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">PDF Viewer</span>
        </div>

        {/* Download Button */}
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
          title="Download PDF"
        >
          <FaDownload size={14} />
          Download
        </button>
      </div>

      {/* PDF Content */}
      <div className="flex-1 relative">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
            <div className="flex flex-col items-center">
              <FaSpinner className="animate-spin text-blue-600 text-3xl mb-4" />
              <p className="text-gray-600">Loading document...</p>
            </div>
          </div>
        )}

        <iframe
          src={viewerUrl}
          className="w-full h-full border-0"
          title="PDF Document"
          onLoad={handleLoad}
          onError={handleError}
          style={{ minHeight: '500px' }}
        />
      </div>
    </div>
  )
}

export default PDFRenderer
