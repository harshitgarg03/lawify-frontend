import React, { useEffect, useRef } from 'react'
import * as pdfjsLib from 'pdfjs-dist'

interface PDFPageProps {
  page: pdfjsLib.PDFPageProxy
  scale: number
  pageNumber: number
}

const PDFPage: React.FC<PDFPageProps> = ({ page, scale, pageNumber }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!page || !canvasRef.current) return

    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    if (!context) return

    const viewport = page.getViewport({ scale })
    canvas.height = viewport.height
    canvas.width = viewport.width

    const renderContext = {
      canvasContext: context,
      viewport: viewport
    }

    page.render(renderContext)
  }, [page, scale])

  return (
    <div className="flex flex-col items-center mb-4">
      <div className="text-sm text-gray-500 mb-2">Page {pageNumber}</div>
      <canvas
        ref={canvasRef}
        className="border border-gray-200 shadow-sm max-w-full h-auto"
      />
    </div>
  )
}

export default PDFPage
