import Button from '@components/Button/Button'
import EditableField from '@components/Form/EditableField'

// Utility function to format date for display (dd/mm/yyyy)
const formatDateForDisplay = (dateString: string): string => {
  if (!dateString) return '-'
  try {
    // Handle dd-mm-yyyy format (API format)
    if (/^\d{2}-\d{2}-\d{4}$/.test(dateString)) {
      const [day, month, year] = dateString.split('-')
      return `${day}/${month}/${year}`
    }

    // Handle other formats
    const date = new Date(dateString)
    if (isNaN(date.getTime())) {
      return dateString
    }
    const day = date.getDate().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const year = date.getFullYear()
    return `${day}/${month}/${year}`
  } catch (error) {
    return dateString
  }
}

// Utility function to convert date for HTML date input (yyyy-mm-dd)
const formatDateForInput = (dateString: string): string => {
  if (!dateString) return ''
  try {
    // Handle dd-mm-yyyy format
    if (/^\d{2}-\d{2}-\d{4}$/.test(dateString)) {
      const [day, month, year] = dateString.split('-')
      return `${year}-${month}-${day}`
    }

    // Handle other formats
    const date = new Date(dateString)
    if (isNaN(date.getTime())) {
      return dateString
    }
    return date.toISOString().split('T')[0]
  } catch (error) {
    return dateString
  }
}

interface CaseInfoGridProps {
  editedData: any
  isEditing: (field: string) => boolean
  updateField: (field: string, value: string) => void
  cancelEdit: (field: string) => void
  startEditing: (field: string) => void
}

export const CaseInfoGrid: React.FC<CaseInfoGridProps> = ({
  editedData,
  isEditing,
  updateField,
  cancelEdit,
  startEditing
}) => {
  return (
    <div className="space-y-8 mb-8">
      {/* Top Row - Case Information and Important Dates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Case Information */}
        <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
          <h3 className="text-lg font-medium mb-4">Case Information</h3>
          <div className="space-y-4">
            <EditableField
              value={editedData?.case_stage || ''}
              isEditing={isEditing('case_stage')}
              onSave={(value: string) => updateField('case_stage', value)}
              onCancel={() => cancelEdit('case_stage')}
              onEdit={() => startEditing('case_stage')}
              label="Case Stage"
            />

            <EditableField
              value={editedData?.case_type || ''}
              isEditing={isEditing('case_type')}
              onSave={(value: string) => updateField('case_type', value)}
              onCancel={() => cancelEdit('case_type')}
              onEdit={() => startEditing('case_type')}
              label="Case Type"
            />

            <div className="grid grid-cols-2 gap-4">
              <EditableField
                value={editedData?.court_name || ''}
                isEditing={isEditing('court_name')}
                onSave={(value: string) => updateField('court_name', value)}
                onCancel={() => cancelEdit('court_name')}
                onEdit={() => startEditing('court_name')}
                label="Court Name"
              />

              <EditableField
                value={editedData?.court_number || ''}
                isEditing={isEditing('court_number')}
                onSave={(value: string) => updateField('court_number', value)}
                onCancel={() => cancelEdit('court_number')}
                onEdit={() => startEditing('court_number')}
                label="Court Number"
              />
            </div>
          </div>
        </div>

        {/* Right Column - Important Dates */}
        <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
          <h3 className="text-lg font-medium mb-4">Important Dates</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <EditableField
                value={
                  isEditing('filing_date')
                    ? formatDateForInput(editedData?.filing_date || '')
                    : formatDateForDisplay(editedData?.filing_date || '')
                }
                isEditing={isEditing('filing_date')}
                onSave={(value: string) => updateField('filing_date', value)}
                onCancel={() => cancelEdit('filing_date')}
                onEdit={() => startEditing('filing_date')}
                label="Filing Date"
                type="date"
              />

              <EditableField
                value={
                  isEditing('registration_date')
                    ? formatDateForInput(editedData?.registration_date || '')
                    : formatDateForDisplay(editedData?.registration_date || '')
                }
                isEditing={isEditing('registration_date')}
                onSave={(value: string) => updateField('registration_date', value)}
                onCancel={() => cancelEdit('registration_date')}
                onEdit={() => startEditing('registration_date')}
                label="Registration Date"
                type="date"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <EditableField
                value={editedData?.filing_number || ''}
                isEditing={isEditing('filing_number')}
                onSave={(value: string) => updateField('filing_number', value)}
                onCancel={() => cancelEdit('filing_number')}
                onEdit={() => startEditing('filing_number')}
                label="Filing Number"
              />

              <EditableField
                value={editedData?.registration_number || ''}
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
                  {editedData?.created_at ? new Date(editedData.created_at).toLocaleString() : '-'}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500 mb-1">Updated At</div>
                <div className="text-sm text-gray-700">
                  {editedData?.updated_at ? new Date(editedData.updated_at).toLocaleString() : '-'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row - Invoice Section (Full Width) */}
      <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium">Invoice</h3>
          <Button
            text="Raise an Invoice"
            onClick={() => console.log('Raise invoice clicked')}
            bg="black"
          />
        </div>
        <div className="mt-4">
          {editedData.invoice_data ? (
            <div className="space-y-2">
              <div className="text-sm text-gray-600">Invoice Available</div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-sm font-medium">
                  Invoice #{editedData.invoice_data.invoice_number}
                </div>
                <div className="text-sm text-gray-600">
                  Amount: {editedData.invoice_data.amount}
                </div>
                <div className="text-sm text-gray-600">Date: {editedData.invoice_data.date}</div>
              </div>
            </div>
          ) : (
            <div className="text-sm text-gray-500">No invoice available</div>
          )}
        </div>
      </div>
    </div>
  )
}
