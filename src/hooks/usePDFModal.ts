import { useState, useCallback } from 'react'

interface PDFModalState {
  isOpen: boolean
  pdfUrl: string
  orderNumber: string
  orderDate: string
}

interface UsePDFModalReturn {
  isOpen: boolean
  pdfUrl: string
  orderNumber: string
  orderDate: string
  openModal: (url: string, orderNum: string, date: string) => void
  closeModal: () => void
}

export const usePDFModal = (): UsePDFModalReturn => {
  const [modalState, setModalState] = useState<PDFModalState>({
    isOpen: false,
    pdfUrl: '',
    orderNumber: '',
    orderDate: ''
  })

  const openModal = useCallback((url: string, orderNum: string, date: string) => {
    setModalState({
      isOpen: true,
      pdfUrl: url,
      orderNumber: orderNum,
      orderDate: date
    })
  }, [])

  const closeModal = useCallback(() => {
    setModalState({
      isOpen: false,
      pdfUrl: '',
      orderNumber: '',
      orderDate: ''
    })
  }, [])

  return {
    isOpen: modalState.isOpen,
    pdfUrl: modalState.pdfUrl,
    orderNumber: modalState.orderNumber,
    orderDate: modalState.orderDate,
    openModal,
    closeModal
  }
}
