import { NextPage } from 'next'
import { useRouter } from 'next/router'
import { useState, useEffect } from 'react'
import Layout from '@components/Layout/Layout'
import Button from '@components/Button/Button'
import { useEditableFields } from '@hooks/useEditableFields'
import { CaseHeader } from '@components/Track/CaseHeader'
import { CaseInfoGrid } from '@components/Track/CaseInfoGrid'
import { CaseTabs, TabType } from '@components/Track/CaseTabs'
import PDFViewerModal from '@components/PDF/PDFViewerModal'
import { usePDFModal } from '@hooks/usePDFModal'
import { mockApiResponse } from '../../../../data/mockCaseData'

const CaseDetailsPage: NextPage = () => {
  const router = useRouter()
  const { cnrno } = router.query
  const [activeTab, setActiveTab] = useState<TabType>('listings')
  const [caseData, setCaseData] = useState(mockApiResponse)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // TODO: Replace with actual API call
  useEffect(() => {
    const fetchCaseData = async () => {
      if (!cnrno) return

      setLoading(true)
      setError(null)

      try {
        // TODO: Replace with actual API call
        // const response = await caseService.getCaseDetails(cnrno as string)
        // setCaseData(response)

        // For now, use mock data
        setCaseData(mockApiResponse)
      } catch (err) {
        setError('Failed to load case details')
        console.error('Error fetching case data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchCaseData()
  }, [cnrno])

  // Initialize editable fields with case data
  const { editedData, isEditing, startEditing, updateField, cancelEdit } = useEditableFields({
    initialData: caseData.case,
    uuid: caseData.case.cnr_number,
    tableName: 'case_details',
    onSave: (data: Record<string, any>) => {
      console.log('Saving case data:', data)
      // TODO: Add actual save API call here
    },
    onSaveSuccess: (response: any) => {
      console.log('Case data saved successfully:', response)
    },
    onSaveError: (error: string) => {
      console.error('Failed to save case data:', error)
    }
  })

  // Initialize PDF modal
  const { isOpen, pdfUrl, orderNumber, orderDate, openModal, closeModal } = usePDFModal()

  const handleBack = () => {
    router.push('/track')
  }

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button text="Back" onClick={handleBack} bg="black" />
        </div>

        <CaseHeader
          editedData={editedData}
          isEditing={isEditing}
          updateField={updateField}
          cancelEdit={cancelEdit}
          startEditing={startEditing}
        />

        <CaseInfoGrid
          editedData={editedData}
          isEditing={isEditing}
          updateField={updateField}
          cancelEdit={cancelEdit}
          startEditing={startEditing}
        />

        <CaseTabs 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          caseData={caseData} 
          onOrderClick={openModal}
        />
      </div>

      {/* PDF Viewer Modal */}
      <PDFViewerModal
        isOpen={isOpen}
        onClose={closeModal}
        pdfUrl={pdfUrl}
        orderNumber={orderNumber}
        orderDate={orderDate}
      />
    </Layout>
  )
}

export default CaseDetailsPage
