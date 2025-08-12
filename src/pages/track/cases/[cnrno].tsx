import { NextPage } from 'next'
import { useRouter } from 'next/router'
import { useState, useMemo } from 'react'
import Layout from '@components/Layout/Layout'
import Button from '@components/Button/Button'
import { useEditableFields } from '@hooks/useEditableFields'
import { CaseHeader } from '@components/Track/CaseHeader'
import { CaseInfoGrid } from '@components/Track/CaseInfoGrid'
import { CaseTabs, TabType } from '@components/Track/CaseTabs'
import PDFViewerModal from '@components/PDF/PDFViewerModal'
import { usePDFModal } from '@hooks/usePDFModal'

import { useCaseDetails, useManualRefetch } from '@api/caseSearch'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useToast } from '@apideck/components'
import { createSuccessToast, createErrorToast } from '@helpers/toast'

const CaseDetailsPage: NextPage = () => {
  const router = useRouter()
  const { cnrno } = router.query
  const [activeTab, setActiveTab] = useState<TabType>('listings')

  // Get user ID from Redux
  const { clerkUserId } = useSelector((state: RootState) => state.user)
  
  // Toast hook
  const { addToast } = useToast()

  // Toast hook
  const { addToast } = useToast()

  // Use real API data
  const {
    data: caseDetailsResponse,
    isLoading: loading,
    error,
    refetch
  } = useCaseDetails(cnrno as string)

  // Manual refetch hook with custom handlers
  const { mutate: triggerRefetch, isPending: isRefetching } = useManualRefetch({
    onSuccess: () => {
      createSuccessToast(
        addToast,
        'Refetch request submitted successfully. Data will be updated shortly.'
      )
    },
    onError: (error: any) => {
      createErrorToast(
        addToast,
        `Failed to submit refetch request: ${error.message || 'Unknown error'}`
      )
    }
  })
  // console.log(caseDetailsResponse)

  // Transform API data to match expected format - memoized to prevent infinite re-renders
  const transformedCaseData = useMemo(() => {
    if (!caseDetailsResponse?.success || !caseDetailsResponse?.data) {
      return null
    }

    return {
      case: {
        cnr_number: caseDetailsResponse.data.cnr_number,
        basic_info_uuid: caseDetailsResponse.data.basic_information?.uuid || '',
        case_type: caseDetailsResponse.data.basic_information?.case_type || '',
        filing_number: caseDetailsResponse.data.basic_information?.filing_number || '',
        filing_date: caseDetailsResponse.data.basic_information?.filing_date || '',
        registration_number: caseDetailsResponse.data.basic_information?.registration_number || '',
        registration_date: caseDetailsResponse.data.basic_information?.registration_date || '',
        case_stage: caseDetailsResponse.data.basic_information?.case_stage || '',
        queue_status: caseDetailsResponse.data.queue_information?.status || 'pending',
        court_name: 'District Court',
        court_number: '1',
        id: 1,
        user_id: 'current_user',
        created_at: caseDetailsResponse.data.queue_information?.added_at || '',
        updated_at: caseDetailsResponse.data.queue_information?.processed_at || '',
        petitioners:
          caseDetailsResponse.data.party_information?.petitioners?.map((p) => ({
            uuid: p.uuid || '',
            party_name: p.party_name,
            advocate_name: p.advocate_name || ''
          })) || [],
        respondents:
          caseDetailsResponse.data.party_information?.respondents?.map((r) => ({
            uuid: r.uuid || '',
            party_name: r.party_name,
            advocate_name: r.advocate_name || ''
          })) || [],
        acts:
          caseDetailsResponse.data.acts_and_sections?.map((act) => ({
            uuid: act.uuid || '',
            act_name: act.act_name || '',
            section: act.section || ''
          })) || [],
        history:
          caseDetailsResponse.data.history?.map((h) => ({
            uuid: h.uuid || '',
            judge: h.judge || '',
            purpose: h.purpose || '',
            hearing_date: h.hearing_date || '',
            business_date: h.business_date || ''
          })) || [],
        orders:
          caseDetailsResponse.data.orders?.map((order) => ({
            uuid: order.uuid || '',
            order_date: order.order_date || '',
            order_details: order.order_details || '',
            order_number: order.order_number || '',
            file_url: order.file_url || '',
            is_downloaded: order.is_downloaded || false,
            download_error: order.download_error || ''
          })) || [],
        ia_statuses: [],
        transfers:
          caseDetailsResponse.data.transfers?.map((transfer) => ({
            uuid: transfer.uuid || '',
            registration_number: transfer.registration_number,
            transfer_date: transfer.transfer_date,
            from_court: transfer.from_court,
            to_court: transfer.to_court
          })) || []
      }
    }
  }, [caseDetailsResponse])

  // Memoize the initial data to prevent unnecessary re-renders
  const basicInfoInitialData = useMemo(() => transformedCaseData?.case || {}, [transformedCaseData])

  // Initialize editable fields for basic information section
  const basicInfoEditableFields = useEditableFields({
    initialData: basicInfoInitialData,
    uuid: transformedCaseData?.case?.basic_info_uuid || undefined,
    tableName: 'track__district__basic_information',
    onSave: (_data: Record<string, any>) => {
      // console.log('Saving basic info:', data)
    },
    onSaveSuccess: (_response: any) => {
      // console.log('Basic info saved successfully:', response)
    },
    onSaveError: (error: string) => {
      console.error('Failed to save basic info:', error)
    }
  })

  // Memoize the initial data to prevent unnecessary re-renders
  const partyInfoInitialData = useMemo(() => transformedCaseData?.case || {}, [transformedCaseData])

  // Initialize editable fields for party information section
  const partyInfoEditableFields = useEditableFields({
    initialData: partyInfoInitialData,
    uuid: transformedCaseData?.case?.basic_info_uuid || undefined,
    tableName: 'track__district__parties',
    onSave: (_data: Record<string, any>) => {
      // console.log('Saving party info:', data)
    },
    onSaveSuccess: (_response: any) => {
      // console.log('Party info saved successfully:', response)
    },
    onSaveError: (error: string) => {
      console.error('Failed to save party info:', error)
    }
  })

  // For backward compatibility, use basic info fields as default
  const { editedData, isEditing, startEditing, updateField, cancelEdit } = basicInfoEditableFields

  // Debug logging
  // console.log('Editable fields initialized:', {
  //   editedData,
  //   hasData: !!editedData,
  //   cnrNumber: transformedCaseData?.case?.cnr_number
  // })

  // Initialize PDF modal
  const { isOpen, pdfUrl, orderNumber, orderDate, openModal, closeModal } = usePDFModal()

  const handleBack = () => {
    router.push('/track')
  }

  const handleManualRefetch = () => {
    console.log('Manual refetch triggered', { cnrno, clerkUserId })

    if (!cnrno || !clerkUserId) {
      console.error('Missing required data:', { cnrno, clerkUserId })
      return
    }

    const payload = {
      cnr_number: cnrno as string,
      operation_type: 'update' as const,
      court_type: 'districtcourt' as const,
      case_number: cnrno as string,
      case_details: {},
      court_code: 0,
      state_code: 0,
      court_complex_code: 0
    }

    console.log('Refetch payload:', payload)
    triggerRefetch(payload)
  }

  // Handle loading state
  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading case details...</p>
          </div>
        </div>
      </Layout>
    )
  }

  // Handle error state
  if (error || !caseDetailsResponse?.success || !transformedCaseData) {
    return (
      <Layout>
        <div className="p-8 max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Button text="Back" onClick={handleBack} bg="black" />
            <Button
              text={isRefetching ? 'Refetching...' : 'Refetch Data'}
              onClick={handleManualRefetch}
              bg="black"
              disabled={isRefetching || !cnrno || !clerkUserId}
            />
          </div>
          <div className="text-center py-12">
            <div className="text-red-600 text-lg font-medium mb-2">Failed to load case details</div>
            <div className="text-gray-600 mb-4">
              {error?.message || caseDetailsResponse?.message || 'Please try again later'}
            </div>
            <Button text="Retry" onClick={() => router.reload()} bg="black" />
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button text="Back" onClick={handleBack} bg="black" />
          <Button
            text={isRefetching ? 'Refetching...' : 'Refetch Data'}
            onClick={handleManualRefetch}
            bg="black"
            disabled={isRefetching || !cnrno || !clerkUserId}
          />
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
          caseData={{
            ...transformedCaseData,
            case: {
              ...transformedCaseData?.case,
              ...partyInfoEditableFields.editedData
            }
          }}
          onOrderClick={openModal}
          onOrdersRefresh={() => refetch()}
          onHistoryRefresh={() => refetch()}
          onActsRefresh={() => refetch()}
          partiesEditingProps={{
            isEditing: partyInfoEditableFields.isEditing,
            updateField: partyInfoEditableFields.updateField,
            cancelEdit: partyInfoEditableFields.cancelEdit,
            startEditing: partyInfoEditableFields.startEditing
          }}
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
