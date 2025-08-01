import React, { useState, useEffect } from 'react'
import { FaSpinner, FaExclamationTriangle } from 'react-icons/fa'
import * as pdfjsLib from 'pdfjs-dist'
import PDFPage from './PDFPage'
import PDFControls from './PDFControls'

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

interface PDFRendererProps {
  pdfUrl: string
  orderNumber: string
  orderDate: string
}

const PDFRenderer: React.FC<PDFRendererProps> = ({ pdfUrl, orderNumber, orderDate }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [pdfDocument, setPdfDocument] = useState<pdfjsLib.PDFDocumentProxy | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [scale, setScale] = useState(1.2)
  const [pages, setPages] = useState<pdfjsLib.PDFPageProxy[]>([])

  useEffect(() => {
    loadPDF()
  }, [pdfUrl])

  const loadPDF = async () => {
    try {
      setIsLoading(true)
      setHasError(false)

      const loadingTask = pdfjsLib.getDocument(pdfUrl)
      const pdf = await loadingTask.promise

      setPdfDocument(pdf)
      setTotalPages(pdf.numPages)

      // Load all pages
      const pagePromises = []
      for (let i = 1; i <= pdf.numPages; i++) {
        pagePromises.push(pdf.getPage(i))
      }

      const loadedPages = await Promise.all(pagePromises)
      setPages(loadedPages)
      setIsLoading(false)
    } catch (error) {
      console.error('Error loading PDF:', error)
      setHasError(true)
      setIsLoading(false)
    }
  }

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
    }
  }

  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev + 0.2, 3.0))
  }

  const handleZoomOut = () => {
    setScale((prev) => Math.max(prev - 0.2, 0.5))
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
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
          onClick={loadPDF}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="flex flex-col items-center">
          <FaSpinner className="animate-spin text-blue-600 text-3xl mb-4" />
          <p className="text-gray-600">Loading document...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* PDF Controls */}
      <PDFControls
        pdfUrl={pdfUrl}
        orderNumber={orderNumber}
        currentPage={currentPage}
        totalPages={totalPages}
        scale={scale}
        onPreviousPage={handlePreviousPage}
        onNextPage={handleNextPage}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onPageChange={handlePageChange}
      />

      {/* PDF Content */}
      <div className="flex-1 overflow-auto bg-gray-100 p-4">
        <div className="flex flex-col items-center">
          {pages.length > 0 && pages[currentPage - 1] && (
            <PDFPage page={pages[currentPage - 1]} scale={scale} pageNumber={currentPage} />
          )}
        </div>
      </div>
    </div>
  )
}

export default PDFRenderer
