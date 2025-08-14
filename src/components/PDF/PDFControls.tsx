import React from 'react'
import {
  FaDownload,
  FaChevronLeft,
  FaChevronRight,
  FaSearchPlus,
  FaSearchMinus
} from 'react-icons/fa'
import { downloadPDF } from '@utils/pdfHelpers'

interface PDFControlsProps {
  pdfUrl: string
  orderNumber: string
  currentPage: number
  totalPages: number
  scale: number
  onPreviousPage: () => void
  onNextPage: () => void
  onZoomIn: () => void
  onZoomOut: () => void
  onPageChange: (page: number) => void
}

const PDFControls: React.FC<PDFControlsProps> = ({
  pdfUrl,
  orderNumber,
  currentPage,
  totalPages,
  scale,
  onPreviousPage,
  onNextPage,
  onZoomIn,
  onZoomOut,
  onPageChange
}) => {
  const handleDownload = async () => {
    try {
      await downloadPDF(pdfUrl, orderNumber)
    } catch (error) {
      console.error('Download failed:', error)
      // You could add a toast notification here
    }
  }

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const page = parseInt(e.target.value)
    if (page >= 1 && page <= totalPages) {
      onPageChange(page)
    }
  }

  return (
    <div className="flex items-center justify-between gap-4 p-4 bg-gray-50 border-b">
      {/* Navigation Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={onPreviousPage}
          disabled={currentPage <= 1}
          className="flex items-center gap-1 px-3 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Previous Page"
        >
          <FaChevronLeft size={12} />
          Previous
        </button>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Page</span>
          <input
            type="number"
            value={currentPage}
            onChange={handlePageInputChange}
            min={1}
            max={totalPages}
            className="w-16 px-2 py-1 text-center border border-gray-300 rounded-md"
          />
          <span className="text-sm text-gray-600">of {totalPages}</span>
        </div>

        <button
          onClick={onNextPage}
          disabled={currentPage >= totalPages}
          className="flex items-center gap-1 px-3 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Next Page"
        >
          Next
          <FaChevronRight size={12} />
        </button>
      </div>

      {/* Zoom Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={onZoomOut}
          className="flex items-center gap-1 px-3 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          title="Zoom Out"
        >
          <FaSearchMinus size={12} />
        </button>

        <span className="text-sm text-gray-600 min-w-[60px] text-center">
          {Math.round(scale * 100)}%
        </span>

        <button
          onClick={onZoomIn}
          className="flex items-center gap-1 px-3 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          title="Zoom In"
        >
          <FaSearchPlus size={12} />
        </button>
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
  )
}

export default PDFControls
