import { NextPage } from 'next'
import { useRouter } from 'next/router'
import { useState } from 'react'
import Layout from '@components/Layout/Layout'
import Button from '@components/Button/Button'
import EditableField from '@components/Form/EditableField'
import { useEditableFields } from '@hooks/useEditableFields'
import {
  FiDownload,
  FiUpload,
  FiPlus,
  FiFileText,
  FiUsers,
  FiEdit3,
  FiList,
  FiPhone,
  FiMail
} from 'react-icons/fi'

// Mock data structure
const mockCaseData = {
  fileNo: '1',
  defaultBillingCurrency: 'INR',
  caseType: 'Civil Appeal 1/2025',
  court: 'Supreme Court',
  diaryNumber: '40952/2024',
  title: 'Sanjeev Mahajan Vs Indian Bank (Erstwhile Allahabad Bank)',
  stage: 'Under Trial',
  subject:
    '2501-Insolvency Laws and Insolvency and Bankruptcy Code, 2016 : Insolvency Laws and Insolvency and Bankruptcy Code, 2016',
  courtJurisdictionState: 'Delhi',
  courtJurisdictionDistrict: 'Delhi',
  dateOfFiling: '6th Sep 2024',
  dateOfDisposal: '2nd Jan 2025',
  lastUpdate: 'May 01 2025, 09:24:28 pm',
  createdOn: 'Aug 05 2025, 04:43:57 am',
  createdBy: 'System Admin',
  status: 'DISPOSED'
}

// Mock data for tabs
const mockListings = [
  {
    id: 1,
    date: 'Thursday, Jan 2nd 2025',
    court: 'Civil Appeal 1/2025',
    status: 'Disposed',
    documents: ['Order Copy', 'Judgment']
  }
]

const mockOrders = [
  {
    id: 1,
    orderNumber: 'ORD/2025/001',
    date: '2nd Jan 2025',
    type: 'Final Judgment',
    status: 'Disposed',
    description: 'Final judgment disposing the appeal'
  }
]

const mockNotes = [
  {
    id: 1,
    title: 'Case Strategy',
    content: 'Focus on insolvency law precedents',
    createdBy: 'Legal Team',
    createdAt: '1st Jan 2025',
    priority: 'High'
  }
]

const mockContacts = [
  {
    id: 1,
    name: 'Advocate Smith',
    role: 'Lead Counsel',
    phone: '+91 98765 43210',
    email: 'advocate.smith@lawfirm.com',
    type: 'Advocate'
  },
  {
    id: 2,
    name: 'Sanjeev Mahajan',
    role: 'Petitioner',
    phone: '+91 98765 43211',
    email: 'sanjeev.mahajan@email.com',
    type: 'Client'
  }
]

type TabType = 'listings' | 'orders' | 'notes' | 'contacts'

const CaseDetailsPage: NextPage = () => {
  const router = useRouter()
  const { cnrno } = router.query
  const [activeTab, setActiveTab] = useState<TabType>('listings')

  // Initialize editable fields
  const { editedData, isEditing, startEditing, updateField, cancelEdit } = useEditableFields({
    initialData: mockCaseData,
    uuid: `case_${cnrno}`,
    tableName: 'case_details',
    onSave: (data: Record<string, any>) => {
      console.log('Saving case data:', data)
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
              <h3 className="text-lg font-medium">Case Listings</h3>
              <div className="flex gap-2">
                <Button text="Upload Order" onClick={() => {}} bg="white" />
                <Button text="Download All" onClick={() => {}} bg="white" />
              </div>
            </div>
            {mockListings.length > 0 ? (
              <div className="space-y-3">
                {mockListings.map((listing) => (
                  <div
                    key={listing.id}
                    className="bg-white border border-border_color-primary rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-gray-900">{listing.date}</h4>
                        <p className="text-sm text-gray-600 mt-1">in {listing.court}</p>
                        <div className="flex gap-2 mt-2">
                          {listing.documents.map((doc, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800"
                            >
                              {doc}
                            </span>
                          ))}
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          listing.status === 'Disposed'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {listing.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-6 text-center">
                <FiFileText className="mx-auto text-gray-400 text-3xl mb-2" />
                <p className="text-gray-600">No listings available</p>
                <p className="text-sm text-gray-500 mt-1">
                  Case listings will appear here when available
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
            {mockOrders.length > 0 ? (
              <div className="space-y-3">
                {mockOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white border border-border_color-primary rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium text-gray-900">{order.orderNumber}</h4>
                          <span className="text-sm text-gray-500">{order.date}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{order.type}</p>
                        <p className="text-sm text-gray-700 mt-2">{order.description}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button text="Download" onClick={() => {}} bg="white" />
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            order.status === 'Disposed'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {order.status}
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
      case 'notes':
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Notes</h3>
              <Button text="Add Note" onClick={() => {}} bg="black" />
            </div>
            {mockNotes.length > 0 ? (
              <div className="space-y-3">
                {mockNotes.map((note) => (
                  <div
                    key={note.id}
                    className="bg-white border border-border_color-primary rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium text-gray-900">{note.title}</h4>
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              note.priority === 'High'
                                ? 'bg-red-100 text-red-800'
                                : note.priority === 'Medium'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-green-100 text-green-800'
                            }`}
                          >
                            {note.priority}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 mt-2">{note.content}</p>
                        <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                          <span>By {note.createdBy}</span>
                          <span>{note.createdAt}</span>
                        </div>
                      </div>
                      <Button text="Edit" onClick={() => {}} bg="white" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-6 text-center">
                <FiEdit3 className="mx-auto text-gray-400 text-3xl mb-2" />
                <p className="text-gray-600">No notes added</p>
                <p className="text-sm text-gray-500 mt-1">
                  Add notes to track important information
                </p>
              </div>
            )}
          </div>
        )
      case 'contacts':
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Contacts</h3>
              <Button text="Add Contact" onClick={() => {}} bg="black" />
            </div>
            {mockContacts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mockContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="bg-white border border-border_color-primary rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium text-gray-900">{contact.name}</h4>
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              contact.type === 'Advocate'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-green-100 text-green-800'
                            }`}
                          >
                            {contact.type}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{contact.role}</p>
                        <div className="space-y-1 mt-3">
                          <div className="flex items-center gap-2 text-sm text-gray-700">
                            <FiPhone size={14} />
                            <span>{contact.phone}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-700">
                            <FiMail size={14} />
                            <span>{contact.email}</span>
                          </div>
                        </div>
                      </div>
                      {/* <Button text="Edit" onClick={() => {}} bg="white" /> */}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-6 text-center">
                <FiUsers className="mx-auto text-gray-400 text-3xl mb-2" />
                <p className="text-gray-600">No contacts added</p>
                <p className="text-sm text-gray-500 mt-1">Add contacts related to this case</p>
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
                <span className="text-sm text-gray-500">File No. #{editedData.fileNo}</span>
                <span className="text-sm text-gray-500">
                  Default Billing Currency: {editedData.defaultBillingCurrency}
                </span>
              </div>
              <div className="text-sm text-gray-600 mb-2">
                {editedData.caseType} {editedData.court}
              </div>
              <div className="text-sm text-gray-600 mb-4">
                Diary Number {editedData.diaryNumber}
              </div>

              {/* Editable Case Title */}
              <div className="mb-4">
                <EditableField
                  value={editedData.title}
                  isEditing={isEditing('title')}
                  onSave={(value: string) => updateField('title', value)}
                  onCancel={() => cancelEdit('title')}
                  onEdit={() => startEditing('title')}
                  className="text-2xl font-semibold"
                />
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              {getStatusBadge(editedData.status)}
              <div className="flex gap-2">
                <span className="text-sm text-gray-500">Unlisted</span>
                <span className="text-sm text-red-600">● Disposed</span>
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
                  value={editedData.stage}
                  isEditing={isEditing('stage')}
                  onSave={(value: string) => updateField('stage', value)}
                  onCancel={() => cancelEdit('stage')}
                  onEdit={() => startEditing('stage')}
                  label="Stage"
                />

                <EditableField
                  value={editedData.subject}
                  isEditing={isEditing('subject')}
                  onSave={(value: string) => updateField('subject', value)}
                  onCancel={() => cancelEdit('subject')}
                  onEdit={() => startEditing('subject')}
                  label="Subject"
                  type="textarea"
                />

                <div className="grid grid-cols-2 gap-4">
                  <EditableField
                    value={editedData.courtJurisdictionState}
                    isEditing={isEditing('courtJurisdictionState')}
                    onSave={(value: string) => updateField('courtJurisdictionState', value)}
                    onCancel={() => cancelEdit('courtJurisdictionState')}
                    onEdit={() => startEditing('courtJurisdictionState')}
                    label="Court Jurisdiction State"
                  />

                  <EditableField
                    value={editedData.courtJurisdictionDistrict}
                    isEditing={isEditing('courtJurisdictionDistrict')}
                    onSave={(value: string) => updateField('courtJurisdictionDistrict', value)}
                    onCancel={() => cancelEdit('courtJurisdictionDistrict')}
                    onEdit={() => startEditing('courtJurisdictionDistrict')}
                    label="Court Jurisdiction District"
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
                    value={editedData.dateOfFiling}
                    isEditing={isEditing('dateOfFiling')}
                    onSave={(value: string) => updateField('dateOfFiling', value)}
                    onCancel={() => cancelEdit('dateOfFiling')}
                    onEdit={() => startEditing('dateOfFiling')}
                    label="Date of Filing"
                  />

                  <EditableField
                    value={editedData.dateOfDisposal}
                    isEditing={isEditing('dateOfDisposal')}
                    onSave={(value: string) => updateField('dateOfDisposal', value)}
                    onCancel={() => cancelEdit('dateOfDisposal')}
                    onEdit={() => startEditing('dateOfDisposal')}
                    label="Date of Disposal"
                  />
                </div>

                <EditableField
                  value={editedData.lastUpdate}
                  isEditing={isEditing('lastUpdate')}
                  onSave={(value: string) => updateField('lastUpdate', value)}
                  onCancel={() => cancelEdit('lastUpdate')}
                  onEdit={() => startEditing('lastUpdate')}
                  label="Last Update"
                />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Created On</div>
                    <div className="text-sm text-gray-700">{editedData.createdOn}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Created By</div>
                    <div className="text-sm text-gray-700">{editedData.createdBy}</div>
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
                { id: 'listings', label: 'Listings', icon: FiFileText },
                { id: 'orders', label: 'Orders', icon: FiList },
                { id: 'notes', label: 'Notes', icon: FiEdit3 },
                { id: 'contacts', label: 'Contacts', icon: FiUsers }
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
