import { NextPage } from 'next'
import { useRouter } from 'next/router'
import { useState, useEffect } from 'react'
import Layout from '@components/Layout/Layout'
import Button from '@components/Button/Button'
import EditableField from '@components/Form/EditableField'
import { useEditableFields } from '@hooks/useEditableFields'
import { FiFileText, FiUsers, FiEdit3, FiList } from 'react-icons/fi'

// Mock data structure matching backend API response
const mockApiResponse = {
  success: true,
  message: 'Case details retrieved successfully',
  case: {
    cnr_number: 'PBBT010029612025',
    case_type: 'EXE - EXECUTION sssho',
    filing_number: '978/2025',
    filing_date: '20-03-2025',
    registration_number: '90/2025',
    registration_date: '20-03-2025',
    case_stage: 'Under Trial',
    court_name: 'District Court',
    court_number: '1',
    id: 1,
    user_id: 'user_123',
    created_at: '2025-08-05T03:38:57.654Z',
    updated_at: '2025-08-05T03:38:57.654Z',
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
    ],
    acts: [
      {
        act_name: 'Contract Act',
        section: 'Section 73'
      }
    ],
    history: [
      {
        judge: 'Hon. Justice Kumar',
        purpose: 'First Hearing',
        hearing_date: '2024-02-01',
        business_date: '2024-02-01'
      }
    ],
    orders: [
      {
        order_date: '2024-01-20',
        order_details:
          'Order for production of documents by the defendant within 15 days from the date of this order.',
        order_number: 'ORD/001/2024',
        file_url: 'https://www.princexml.com/samples/newsletter/drylab.pdf',
        is_downloaded: true
      },
      {
        order_date: '2024-02-05',
        order_details:
          'Interim injunction granted restraining the defendant from disposing of the disputed property until further orders.',
        order_number: 'ORD/002/2024',
        file_url: 'https://www.princexml.com/samples/textbook/somatosensory.pdf',
        is_downloaded: false
      },
      {
        order_date: '2024-02-15',
        order_details:
          'Case adjourned to 2024-03-01 for cross-examination of plaintiff witness and uphold until further orders.',
        order_number: 'ORD/003/2024',
        file_url: 'https://www.princexml.com/samples/usenix/example.pdf',
        is_downloaded: true
      }
    ],
    ia_statuses: [],
    transfers: []
  }
}

type TabType = 'listings' | 'orders' | 'acts' | 'contacts'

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

  const handleBack = () => {
    router.push('/track')
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      DISPOSED: { bg: 'bg-red-100', text: 'text-red-800', label: 'DISPOSED' },
      PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'PENDING' },
      ACTIVE: { bg: 'bg-green-100', text: 'text-green-800', label: 'ACTIVE' }
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig['PENDING']

    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}
      >
        {config.label}
      </span>
    )
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'listings':
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Case History</h3>
              <div className="flex gap-2">
                <Button text="Add Hearing" onClick={() => {}} bg="black" />
              </div>
            </div>
            {caseData.case.history && caseData.case.history.length > 0 ? (
              <div className="space-y-3">
                {caseData.case.history.map((hearing, index) => (
                  <div
                    key={index}
                    className="bg-white border border-border_color-primary rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium text-gray-900">{hearing.purpose}</h4>
                          <span className="text-sm text-gray-500">{hearing.hearing_date}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">Judge: {hearing.judge}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          Business Date: {hearing.business_date}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-6 text-center">
                <FiFileText className="mx-auto text-gray-400 text-3xl mb-2" />
                <p className="text-gray-600">No hearings available</p>
                <p className="text-sm text-gray-500 mt-1">
                  Case hearing history will appear here when available
                </p>
              </div>
            )}
          </div>
        )
      case 'orders':
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Orders</h3>
              <Button text="Add Order" onClick={() => {}} bg="black" />
            </div>
            {caseData.case.orders && caseData.case.orders.length > 0 ? (
              <div className="space-y-3">
                {caseData.case.orders.map((order, index) => (
                  <div
                    key={index}
                    className="bg-white border border-border_color-primary rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium text-gray-900">{order.order_number}</h4>
                          <span className="text-sm text-gray-500">{order.order_date}</span>
                        </div>
                        <p className="text-sm text-gray-700 mt-2">{order.order_details}</p>
                      </div>
                      <div className="flex gap-2">
                        {order.file_url && (
                          <Button
                            text="Download"
                            onClick={() => window.open(order.file_url, '_blank')}
                            bg="white"
                          />
                        )}
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            order.is_downloaded
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {order.is_downloaded ? 'Downloaded' : 'Available'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-6 text-center">
                <FiList className="mx-auto text-gray-400 text-3xl mb-2" />
                <p className="text-gray-600">No orders found</p>
                <p className="text-sm text-gray-500 mt-1">Court orders will be displayed here</p>
              </div>
            )}
          </div>
        )
      case 'acts':
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Acts & Sections</h3>
              <Button text="Add Act" onClick={() => {}} bg="black" />
            </div>
            {caseData.case.acts && caseData.case.acts.length > 0 ? (
              <div className="space-y-3">
                {caseData.case.acts.map((act, index) => (
                  <div
                    key={index}
                    className="bg-white border border-border_color-primary rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{act.act_name}</h4>
                        <p className="text-sm text-gray-600 mt-1">{act.section}</p>
                      </div>
                      <Button text="Edit" onClick={() => {}} bg="white" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-6 text-center">
                <FiList className="mx-auto text-gray-400 text-3xl mb-2" />
                <p className="text-gray-600">No acts added</p>
                <p className="text-sm text-gray-500 mt-1">Acts and sections will appear here</p>
              </div>
            )}
          </div>
        )
      case 'contacts':
        const allParties = [
          ...(caseData.case.petitioners || []).map((p) => ({ ...p, type: 'Petitioner' })),
          ...(caseData.case.respondents || []).map((r) => ({ ...r, type: 'Respondent' }))
        ]

        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Parties</h3>
              <Button text="Add Party" onClick={() => {}} bg="black" />
            </div>
            {allParties.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {allParties.map((party, index) => (
                  <div
                    key={index}
                    className="bg-white border border-border_color-primary rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium text-gray-900">{party.party_name}</h4>
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              party.type === 'Petitioner'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {party.type}
                          </span>
                        </div>
                        {party.advocate_name && (
                          <p className="text-sm text-gray-600 mt-1">
                            Advocate: {party.advocate_name}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-6 text-center">
                <FiUsers className="mx-auto text-gray-400 text-3xl mb-2" />
                <p className="text-gray-600">No parties added</p>
                <p className="text-sm text-gray-500 mt-1">
                  Petitioners and respondents will appear here
                </p>
              </div>
            )}
          </div>
        )
      default:
        return null
    }
  }

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button text="Back" onClick={handleBack} bg="black" />
        </div>

        {/* Case Header */}
        <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6 mb-8">
          <div className="flex justify-between items-start mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-2">
                <span className="text-sm text-gray-500">CNR: {editedData.cnr_number}</span>
                <span className="text-sm text-gray-500">
                  Court: {editedData.court_name} #{editedData.court_number}
                </span>
              </div>
              <div className="text-sm text-gray-600 mb-2">{editedData.case_type}</div>
              <div className="text-sm text-gray-600 mb-4">
                Filing Number: {editedData.filing_number}
              </div>

              {/* Editable Case Type */}
              <div className="mb-4">
                <EditableField
                  value={editedData.case_type}
                  isEditing={isEditing('case_type')}
                  onSave={(value: string) => updateField('case_type', value)}
                  onCancel={() => cancelEdit('case_type')}
                  onEdit={() => startEditing('case_type')}
                  className="text-2xl font-semibold"
                />
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              {getStatusBadge(editedData.case_stage)}
              <div className="flex gap-2">
                <span className="text-sm text-gray-500">
                  Registration: {editedData.registration_number}
                </span>
              </div>
              <Button text="Add/Edit Listing" onClick={() => {}} bg="white" />
            </div>
          </div>
        </div>

        {/* Case Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Left Column */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
              <h3 className="text-lg font-medium mb-4">Case Information</h3>
              <div className="space-y-4">
                <EditableField
                  value={editedData.case_stage}
                  isEditing={isEditing('case_stage')}
                  onSave={(value: string) => updateField('case_stage', value)}
                  onCancel={() => cancelEdit('case_stage')}
                  onEdit={() => startEditing('case_stage')}
                  label="Case Stage"
                />

                <EditableField
                  value={editedData.case_type}
                  isEditing={isEditing('case_type')}
                  onSave={(value: string) => updateField('case_type', value)}
                  onCancel={() => cancelEdit('case_type')}
                  onEdit={() => startEditing('case_type')}
                  label="Case Type"
                />

                <div className="grid grid-cols-2 gap-4">
                  <EditableField
                    value={editedData.court_name}
                    isEditing={isEditing('court_name')}
                    onSave={(value: string) => updateField('court_name', value)}
                    onCancel={() => cancelEdit('court_name')}
                    onEdit={() => startEditing('court_name')}
                    label="Court Name"
                  />

                  <EditableField
                    value={editedData.court_number}
                    isEditing={isEditing('court_number')}
                    onSave={(value: string) => updateField('court_number', value)}
                    onCancel={() => cancelEdit('court_number')}
                    onEdit={() => startEditing('court_number')}
                    label="Court Number"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
              <h3 className="text-lg font-medium mb-4">Important Dates</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <EditableField
                    value={editedData.filing_date}
                    isEditing={isEditing('filing_date')}
                    onSave={(value: string) => updateField('filing_date', value)}
                    onCancel={() => cancelEdit('filing_date')}
                    onEdit={() => startEditing('filing_date')}
                    label="Filing Date"
                  />

                  <EditableField
                    value={editedData.registration_date}
                    isEditing={isEditing('registration_date')}
                    onSave={(value: string) => updateField('registration_date', value)}
                    onCancel={() => cancelEdit('registration_date')}
                    onEdit={() => startEditing('registration_date')}
                    label="Registration Date"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <EditableField
                    value={editedData.filing_number}
                    isEditing={isEditing('filing_number')}
                    onSave={(value: string) => updateField('filing_number', value)}
                    onCancel={() => cancelEdit('filing_number')}
                    onEdit={() => startEditing('filing_number')}
                    label="Filing Number"
                  />

                  <EditableField
                    value={editedData.registration_number}
                    isEditing={isEditing('registration_number')}
                    onSave={(value: string) => updateField('registration_number', value)}
                    onCancel={() => cancelEdit('registration_number')}
                    onEdit={() => startEditing('registration_number')}
                    label="Registration Number"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Created At</div>
                    <div className="text-sm text-gray-700">
                      {new Date(editedData.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Updated At</div>
                    <div className="text-sm text-gray-700">
                      {new Date(editedData.updated_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Actions</h3>
                <Button text="ACTIONS" onClick={() => {}} bg="black" />
              </div>
              <div className="mt-4 flex gap-2">
                <Button text="Raise an Invoice" onClick={() => {}} bg="white" />
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="bg-white rounded-xl shadow-sm border border-border_color-primary">
          {/* Tab Headers */}
          <div className="border-b border-border_color-primary">
            <div className="flex">
              {[
                { id: 'listings', label: 'History', icon: FiFileText },
                { id: 'orders', label: 'Orders', icon: FiList },
                { id: 'acts', label: 'Acts & Sections', icon: FiEdit3 },
                { id: 'contacts', label: 'Parties', icon: FiUsers }
              ].map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    className={`flex items-center gap-2 py-4 px-6 font-medium text-sm border-b-2 transition-colors ${
                      activeTab === tab.id
                        ? 'text-primary-600 border-primary-600'
                        : 'text-text_color-secondary border-transparent hover:text-primary-600'
                    }`}
                    onClick={() => setActiveTab(tab.id as TabType)}
                  >
                    <Icon size={16} />
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6">{renderTabContent()}</div>
        </div>
      </div>
    </Layout>
  )
}

export default CaseDetailsPage
