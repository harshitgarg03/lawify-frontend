import React from 'react'
import { FaDownload } from 'react-icons/fa'
import { downloadPDF } from '@utils/pdfHelpers'

interface PDFControlsProps {
  pdfUrl: string
  orderNumber: string
}

const PDFControls: React.FC<PDFControlsProps> = ({ pdfUrl, orderNumber }) => {
  const handleDownload = async () => {
    try {
      await downloadPDF(pdfUrl, orderNumber)
    } catch (error) {
      console.error('Download failed:', error)
      // You could add a toast notification here
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleDownload}
        className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
        title="Download PDF"
      >
        <FaDownload size={14} />
        Download
      </button>
    </div>
  )
}

export default PDFControls
