import { NextPage } from 'next'
import { useRouter } from 'next/router'
import Layout from '@components/Layout/Layout'
import { useCaseDetails } from '@api/caseSearch'
import Button from '@components/Button/Button'
import CaseQueueStatusBadge from '@components/CaseSearch/CaseQueueStatusBadge'
import { FaFileAlt, FaHistory, FaExchangeAlt, FaGavel } from 'react-icons/fa'
import { Party, ActAndSection, CaseHistory, CaseTransfer, Order } from '@models/caseSearch'
import EditableField from '@components/Form/EditableField'
import EditableSection from '@components/Form/EditableSection'
import { useEditableFields } from '@hooks/useEditableFields'
import PDFViewerModal from '@components/PDF/PDFViewerModal'
import { usePDFModal } from '@hooks/usePDFModal'

// Utility function to generate a UUID from a string (for fallback)
const generateUUIDFromString = (str: string): string => {
  // Simple hash-based UUID generation for fallback
  // This creates a consistent UUID-like string from the CNR number
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash // Convert to 32-bit integer
  }

  // Convert to a UUID-like format
  const hashStr = Math.abs(hash).toString(16).padStart(8, '0')
  return `${hashStr.slice(0, 8)}-${hashStr.slice(0, 4)}-4${hashStr.slice(1, 4)}-8${hashStr.slice(
    0,
    3
  )}-${hashStr.slice(0, 12).padEnd(12, '0')}`
}

// Utility function to format date to dd/mm/yyyy
const formatDate = (dateString: string): string => {
  if (!dateString) return '-'
  try {
    const date = new Date(dateString)
    // Check if date is valid
    if (isNaN(date.getTime())) {
      console.warn('Invalid date string:', dateString)
      return dateString // Return original if parsing fails
    }
    const day = date.getDate().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const year = date.getFullYear()
    return `${day}/${month}/${year}`
  } catch (error) {
    console.warn('Error formatting date:', dateString, error)
    return dateString // Return original if parsing fails
  }
}

// Dummy data for testing (commented out - now using real API data)
// // const dummyCaseData = {
//   cnr_number: 'DLCT01-000001-2024',
//   basic_information: {
//     case_type: 'Civil Suit',
//     filing_number: 'CS/001/2024',
//     filing_date: '2024-01-15',
//     registration_number: 'REG/001/2024',
//     registration_date: '2024-01-16',
//     case_stage: 'Under Trial'
//   },
//   queue_information: {
//     status: 'completed',
//     added_at: '2024-01-15T10:30:00.000Z',
//     processed_at: '2024-01-15T11:00:00.000Z',
//     error_message: null
//   },
//   party_information: {
//     petitioners: [
//       {
//         party_name: 'John Doe',
//         advocate_name: 'Advocate Smith'
//       }
//     ],
//     respondents: [
//       {
//         party_name: 'Jane Corporation',
//         advocate_name: 'Advocate Johnson'
//       }
//     ]
//   },
//   acts_and_sections: [
//     {
//       act_name: 'Contract Act',
//       section: 'Section 73'
//     }
//   ],
//   history: [
//     {
//       judge: 'Hon. Justice Kumar',
//       purpose: 'First Hearing',
//       hearing_date: '2024-02-01',
//       business_date: '2024-02-01'
//     }
//   ],
//   transfers: [],
//   orders: [
//     {
//       order_date: '2024-01-20',
//       order_details:
//         'Order for production of documents by the defendant within 15 days from the date of this order.',
//       order_number: 'ORD/001/2024',
//       file_url: 'https://www.princexml.com/samples/newsletter/drylab.pdf',
//       is_downloaded: true
//     },
//     {
//       order_date: '2024-02-05',
//       order_details:
//         'Interim injunction granted restraining the defendant from disposing of the disputed property until further orders.',
//       order_number: 'ORD/002/2024',
//       file_url: 'https://www.princexml.com/samples/textbook/somatosensory.pdf',
//       is_downloaded: false
//     },
//     {
//       order_date: '2024-02-15',
//       order_details:
//         'Case adjourned to 2024-03-01 for cross-examination of plaintiff witness and uphold until further orders.',
//       order_number: 'ORD/003/2024',
//       file_url: 'https://www.princexml.com/samples/usenix/example.pdf',
//       is_downloaded: true
//     }
//   ]
// }

const CaseDetailsPage: NextPage = () => {
  const router = useRouter()
  const { cnrno } = router.query
  const { data: caseDetailsResponse, isLoading: isLoadingCaseInfo } = useCaseDetails(
    cnrno as string
  )

  // Initialize editable fields with real API data
  const { editedData, isEditing, startEditing, updateField, cancelEdit } = useEditableFields({
    initialData: caseDetailsResponse?.data?.basic_information,
    uuid:
      caseDetailsResponse?.data?.basic_information?.uuid ||
      generateUUIDFromString(`basic_${caseDetailsResponse?.data?.cnr_number || ''}`), // Use UUID or generate from CNR
    tableName: 'track__dithstrict__basic_information',
    onSave: (data: Record<string, any>) => {
      console.log('Saving basic information data:', data)
    },
    onSaveSuccess: (response: any) => {
      console.log('Basic information saved successfully:', response)
      // You can show a success toast here
    },
    onSaveError: (error: string) => {
      console.error('Failed to save basic information:', error)
      // You can show an error toast here
    }
  })

  // Initialize editable fields for party information
  const {
    editedData: editedPartyData,
    isEditing: isEditingParty,
    startEditing: startEditingParty,
    updateField: updatePartyField,
    cancelEdit: cancelPartyEdit
  } = useEditableFields({
    initialData: caseDetailsResponse?.data?.party_information,
    uuid:
      caseDetailsResponse?.data?.basic_information?.uuid || // Use the same UUID as basic info since parties belong to the same case
      generateUUIDFromString(`party_${caseDetailsResponse?.data?.cnr_number || ''}`), // Fallback to generated UUID
    tableName: 'track__district__parties',
    onSave: (data: Record<string, any>) => {
      console.log('Saving party information data:', data)
    },
    onSaveSuccess: (response: any) => {
      console.log('Party information saved successfully:', response)
    },
    onSaveError: (error: string) => {
      console.error('Failed to save party information:', error)
    }
  })

  // Initialize PDF modal
  const { isOpen, pdfUrl, orderNumber, orderDate, openModal, closeModal } = usePDFModal()

  const handleBack = () => {
    router.push('/track')
  }

  if (isLoadingCaseInfo) {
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

  if (!caseDetailsResponse || !caseDetailsResponse.success) {
    return (
      <Layout>
        <div className="p-8">
          <div className="flex items-center gap-4 mb-6">
            <Button text="Back" onClick={handleBack} bg="black" />
          </div>
          <div className="text-center text-gray-500">
            Failed to load case details.
            {caseDetailsResponse?.message && ` Error: ${caseDetailsResponse.message}`}
          </div>
        </div>
      </Layout>
    )
  }

  // Using real API data
  const caseInfo = caseDetailsResponse.data

  // Debug case information and UUIDs
  console.log('Full Case Info from API:', caseInfo)
  // console.log('Basic Information UUID:', caseInfo?.basic_information?.uuid)
  // console.log('Party Information UUID:', caseInfo?.party_information?.uuid)
  console.log('CNR Number:', caseInfo?.cnr_number)
  console.log('Party Information from API:', caseInfo?.party_information)
  console.log('Edited Party Data:', editedPartyData)

  // Temporary fallback data for testing if API doesn't return party info
  const fallbackPartyData = {
    petitioners: [
      {
        party_name: 'John Doe',
        advocate_name: 'Advocate Smith'
      }
    ],
    respondents: [
      {
        party_name: 'Jane Corporation',
        advocate_name: 'Advocate Johnson'
      }
    ]
  }

  // Use fallback data if API data is missing or empty
  const displayPartyData =
    editedPartyData && Object.keys(editedPartyData).length > 0 ? editedPartyData : fallbackPartyData
  // console.log(caseInfo)

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button text="Back" onClick={handleBack} bg="black" />
        </div>

        <div className="space-y-8">
          {/* Case Status Card */}
          <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-semibold mb-2">Case Details</h1>
                <div className="text-text_color-secondary font-medium">
                  CNR Number: {caseInfo.cnr_number}
                </div>
              </div>
              <CaseQueueStatusBadge status={caseInfo.queue_information.status} />
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Basic Info & Parties */}
            <div className="lg:col-span-2 space-y-8">
              {/* Basic Information */}
              <EditableSection
                title="Basic Information"
                icon={<FaFileAlt className="text-primary-600 text-xl" />}
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <EditableField
                    value={editedData.case_type}
                    isEditing={isEditing('case_type')}
                    onSave={(value: string) => updateField('case_type', value)}
                    onCancel={() => cancelEdit('case_type')}
                    onEdit={() => startEditing('case_type')}
                    label="Case Type"
                  />
                  <EditableField
                    value={editedData.filing_number}
                    isEditing={isEditing('filing_number')}
                    onSave={(value: string) => updateField('filing_number', value)}
                    onCancel={() => cancelEdit('filing_number')}
                    onEdit={() => startEditing('filing_number')}
                    label="Filing Number"
                  />
                  <EditableField
                    value={
                      isEditing('filing_date')
                        ? editedData.filing_date
                        : formatDate(editedData.filing_date)
                    }
                    isEditing={isEditing('filing_date')}
                    onSave={(value: string) => updateField('filing_date', value)}
                    onCancel={() => cancelEdit('filing_date')}
                    onEdit={() => startEditing('filing_date')}
                    label="Filing Date"
                    type="date"
                  />
                  <EditableField
                    value={editedData.registration_number}
                    isEditing={isEditing('registration_number')}
                    onSave={(value: string) => updateField('registration_number', value)}
                    onCancel={() => cancelEdit('registration_number')}
                    onEdit={() => startEditing('registration_number')}
                    label="Registration Number"
                  />
                  <EditableField
                    value={
                      isEditing('registration_date')
                        ? editedData.registration_date || ''
                        : formatDate(editedData.registration_date) ||
                          editedData.registration_date ||
                          ''
                    }
                    isEditing={isEditing('registration_date')}
                    onSave={(value: string) => updateField('registration_date', value)}
                    onCancel={() => cancelEdit('registration_date')}
                    onEdit={() => startEditing('registration_date')}
                    label="Registration Date"
                    type="date"
                  />
                  <EditableField
                    value={editedData.case_stage}
                    isEditing={isEditing('case_stage')}
                    onSave={(value: string) => updateField('case_stage', value)}
                    onCancel={() => cancelEdit('case_stage')}
                    onEdit={() => startEditing('case_stage')}
                    label="Case Stage"
                  />
                </div>
              </EditableSection>

              {/* Party Information */}
              <EditableSection
                title="Party Information"
                icon={<FaGavel className="text-primary-600 text-xl" />}
              >
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-3">Petitioner/Applicant</h3>
                    <div className="space-y-3">
                      {displayPartyData?.petitioners &&
                      Array.isArray(displayPartyData.petitioners) &&
                      displayPartyData.petitioners.length > 0 ? (
                        displayPartyData.petitioners.map((petitioner: Party, index: number) => (
                          <div
                            key={`petitioner-${index}`}
                            className="bg-gray-50 p-4 rounded-lg border border-gray-100 space-y-3"
                          >
                            <EditableField
                              value={petitioner.party_name}
                              isEditing={isEditingParty(`petitioners.${index}.party_name`)}
                              onSave={(value) =>
                                updatePartyField(`petitioners.${index}.party_name`, value)
                              }
                              onCancel={() => cancelPartyEdit(`petitioners.${index}.party_name`)}
                              onEdit={() => startEditingParty(`petitioners.${index}.party_name`)}
                              label="Party Name"
                              placeholder="Enter party name"
                            />
                            <EditableField
                              value={petitioner.advocate_name || ''}
                              isEditing={isEditingParty(`petitioners.${index}.advocate_name`)}
                              onSave={(value) =>
                                updatePartyField(`petitioners.${index}.advocate_name`, value)
                              }
                              onCancel={() => cancelPartyEdit(`petitioners.${index}.advocate_name`)}
                              onEdit={() => startEditingParty(`petitioners.${index}.advocate_name`)}
                              label="Advocate Name"
                              placeholder="Enter advocate name"
                            />
                          </div>
                        ))
                      ) : (
                        <div className="text-sm text-gray-500 p-4 bg-gray-50 rounded-lg border border-gray-100">
                          No Petitioner/Applicant details available.
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-3">Respondent/Defendant</h3>
                    <div className="space-y-3">
                      {displayPartyData?.respondents &&
                      Array.isArray(displayPartyData.respondents) &&
                      displayPartyData.respondents.length > 0 ? (
                        displayPartyData.respondents.map((respondent: Party, index: number) => (
                          <div
                            key={`respondent-${index}`}
                            className="bg-gray-50 p-4 rounded-lg border border-gray-100 space-y-3"
                          >
                            <EditableField
                              value={respondent.party_name}
                              isEditing={isEditingParty(`respondents.${index}.party_name`)}
                              onSave={(value) =>
                                updatePartyField(`respondents.${index}.party_name`, value)
                              }
                              onCancel={() => cancelPartyEdit(`respondents.${index}.party_name`)}
                              onEdit={() => startEditingParty(`respondents.${index}.party_name`)}
                              label="Party Name"
                              placeholder="Enter party name"
                            />
                            <EditableField
                              value={respondent.advocate_name || ''}
                              isEditing={isEditingParty(`respondents.${index}.advocate_name`)}
                              onSave={(value) =>
                                updatePartyField(`respondents.${index}.advocate_name`, value)
                              }
                              onCancel={() => cancelPartyEdit(`respondents.${index}.advocate_name`)}
                              onEdit={() => startEditingParty(`respondents.${index}.advocate_name`)}
                              label="Advocate Name"
                              placeholder="Enter advocate name"
                            />
                          </div>
                        ))
                      ) : (
                        <div className="text-sm text-gray-500 p-4 bg-gray-50 rounded-lg border border-gray-100">
                          No Respondent/Defendant details available.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </EditableSection>
            </div>

            {/* Right Column - Additional Info */}
            <div className="space-y-8">
              {/* Queue Information */}
              <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
                <h2 className="text-lg font-medium mb-4">Queue Information</h2>
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-gray-500">Added At</div>
                    <div className="font-medium">
                      {formatDate(caseInfo.queue_information.added_at)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Processed At</div>
                    <div className="font-medium">
                      {caseInfo.queue_information.processed_at
                        ? formatDate(caseInfo.queue_information.processed_at)
                        : '-'}
                    </div>
                  </div>
                  {caseInfo.queue_information.error_message && (
                    <div>
                      <div className="text-sm text-gray-500">Error Message</div>
                      <div className="font-medium text-red-600">
                        {caseInfo.queue_information.error_message}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Acts Information */}
              <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
                <div className="flex items-center gap-2 mb-4">
                  <FaFileAlt className="text-primary-600 text-xl" />
                  <h2 className="text-lg font-medium">Acts & Sections</h2>
                </div>
                <div className="space-y-3">
                  {caseInfo.acts_and_sections && caseInfo.acts_and_sections.length > 0 ? (
                    caseInfo.acts_and_sections.map((act: ActAndSection, index: number) => (
                      <div
                        key={`act-${act.act_name}-${index}`}
                        className="bg-gray-50 p-4 rounded-lg border border-gray-100"
                      >
                        <div className="font-medium">{act.act_name}</div>
                        <div className="text-sm text-gray-600 mt-1">{act.section}</div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-gray-500">
                      No Acts & Sections information available.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Case History */}
          <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
            <div className="flex items-center gap-2 mb-6">
              <FaHistory className="text-primary-600 text-xl" />
              <h2 className="text-lg font-medium">Case History</h2>
            </div>
            <div className="space-y-4">
              {caseInfo.history && caseInfo.history.length > 0 ? (
                caseInfo.history.map((history: CaseHistory, index: number) => (
                  <div
                    key={`history-${history.hearing_date}-${index}`}
                    className="bg-gray-50 p-4 rounded-lg border border-gray-100"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium">{history.judge}</div>
                        <div className="text-sm text-gray-600 mt-1">{history.purpose}</div>
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatDate(history.hearing_date)}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-gray-500">No case history available.</div>
              )}
            </div>
          </div>

          {/* Case Transfers & Orders */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Case Transfers */}
            <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
              <div className="flex items-center gap-2 mb-6">
                <FaExchangeAlt className="text-primary-600 text-xl" />
                <h2 className="text-lg font-medium">Case Transfers</h2>
              </div>
              <div className="space-y-4">
                {caseInfo.transfers && caseInfo.transfers.length > 0 ? (
                  caseInfo.transfers.map((transfer: CaseTransfer) => (
                    <div
                      key={transfer.id}
                      className="bg-gray-50 p-4 rounded-lg border border-gray-100"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium">
                            Transfer #{transfer.registration_number}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">
                            From: {transfer.from_court}
                          </div>
                          <div className="text-sm text-gray-600">To: {transfer.to_court}</div>
                        </div>
                        <div className="text-sm text-gray-500">{transfer.transfer_date}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-gray-500">
                    No case transfer information available.
                  </div>
                )}
              </div>
            </div>

            {/* Orders Section */}
            <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
              <div className="flex items-center gap-2 mb-6">
                <FaGavel className="text-primary-600 text-xl" />
                <h2 className="text-lg font-medium">Orders</h2>
              </div>
              <div className="space-y-4">
                {caseInfo.orders && caseInfo.orders.length > 0 ? (
                  caseInfo.orders.map((order: Order, index: number) => (
                    <div
                      key={`order-${order.order_number}-${index}`}
                      className="bg-gray-50 p-4 rounded-lg border border-gray-100"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium">Order #{order.order_number}</div>
                          {order.file_url && order.is_downloaded ? (
                            <button
                              onClick={() =>
                                openModal(order.file_url!, order.order_number, order.order_date)
                              }
                              className="text-sm text-primary-600 hover:text-primary-700 mt-1 text-left cursor-pointer underline"
                            >
                              {order.order_details}
                            </button>
                          ) : (
                            <div className="text-sm text-gray-600 mt-1">{order.order_details}</div>
                          )}
                        </div>
                        <div className="text-sm text-gray-500">{formatDate(order.order_date)}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-gray-500">No order information available.</div>
                )}
              </div>
            </div>
          </div>
        </div>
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
