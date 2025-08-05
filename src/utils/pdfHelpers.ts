export const downloadPDF = async (pdfUrl: string, orderNumber: string): Promise<void> => {
  try {
    const filename = generateFileName(orderNumber)

    // Use our API route to download the PDF
    const downloadUrl = `/api/download-pdf?url=${encodeURIComponent(
      pdfUrl
    )}&filename=${encodeURIComponent(filename)}`

    // Create a temporary anchor element for download
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = filename

    // Append to body, click, and remove
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } catch (error) {
    console.error('Error downloading PDF:', error)
    throw new Error('Failed to download PDF')
  }
}

export const generateFileName = (orderNumber: string): string => {
  const sanitizedOrderNumber = orderNumber.replace(/[^a-zA-Z0-9]/g, '_')
  const timestamp = new Date().toISOString().split('T')[0]
  return `Order_${sanitizedOrderNumber}_${timestamp}.pdf`
}

export const isValidPDFUrl = (url: string): boolean => {
  try {
    const urlObj = new URL(url)
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:'
  } catch {
    return false
  }
}

export const openPDFInNewTab = (pdfUrl: string): void => {
  window.open(pdfUrl, '_blank', 'noopener,noreferrer')
}
