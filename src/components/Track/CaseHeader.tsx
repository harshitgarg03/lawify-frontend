// import Button from '@components/Button/Button'
import EditableField from '@components/Form/EditableField'
import { getStatusBadge } from '@helpers/caseUtils'

interface CaseHeaderProps {
  editedData: any
  isEditing: (field: string) => boolean
  updateField: (field: string, value: string) => void
  cancelEdit: (field: string) => void
  startEditing: (field: string) => void
}

export const CaseHeader: React.FC<CaseHeaderProps> = ({
  editedData,
  isEditing,
  updateField,
  cancelEdit,
  startEditing
}) => {
  const statusBadge = getStatusBadge(
    editedData?.queue_status || editedData?.case_stage || 'pending'
  )

  return (
    <div className="bg-white rounded-xl shadow-sm border border-border_color-primary p-6 mb-8">
      <div className="flex justify-between items-start mb-6">
        <div className="flex-1">
          <div className="flex items-center gap-4 mb-2">
            <span className="text-sm text-gray-500">CNR: {editedData?.cnr_number || '-'}</span>
            <span className="text-sm text-gray-500">
              Court: {editedData?.court_name || '-'} #{editedData?.court_number || '-'}
            </span>
          </div>
          <div className="text-sm text-gray-600 mb-2">{editedData?.case_type || '-'}</div>
          <div className="text-sm text-gray-600 mb-4">
            Filing Number: {editedData?.filing_number || '-'}
          </div>

          <div className="mb-4">
            <EditableField
              value={editedData?.case_type || ''}
              isEditing={isEditing('case_type')}
              onSave={(value: string) => updateField('case_type', value)}
              onCancel={() => cancelEdit('case_type')}
              onEdit={() => startEditing('case_type')}
              className="text-2xl font-semibold"
            />
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          <span className={statusBadge.className}>{statusBadge.label}</span>
          <div className="flex gap-2">
            <span className="text-sm text-gray-500">
              Registration: {editedData?.registration_number || '-'}
            </span>
          </div>
          {/* <Button text="Add/Edit Listing" onClick={() => {}} bg="white" /> */}
        </div>
      </div>
    </div>
  )
}
