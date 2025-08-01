import { ReactNode } from 'react'
import { FaSave, FaSpinner } from 'react-icons/fa'

interface EditableSectionProps {
  title: string
  icon?: ReactNode
  children: ReactNode
  className?: string
  hasChanges?: boolean
  isSaving?: boolean
  onSave?: () => void
}

const EditableSection: React.FC<EditableSectionProps> = ({
  title,
  icon,
  children,
  className = '',
  hasChanges = false,
  isSaving = false,
  onSave
}) => {
  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-border_color-primary p-6 ${className}`}
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          {icon}
          <h2 className="text-lg font-medium">{title}</h2>
        </div>

        {hasChanges && onSave && (
          <button
            onClick={onSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSaving ? <FaSpinner className="animate-spin" /> : <FaSave />}
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        )}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

export default EditableSection
