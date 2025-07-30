import { ReactNode } from 'react'
import Button from '@components/Button/Button'

interface EditableSectionProps {
  title: string
  icon?: ReactNode
  hasChanges: boolean
  onSaveAll: () => void
  onCancelAll: () => void
  children: ReactNode
  className?: string
}

const EditableSection: React.FC<EditableSectionProps> = ({
  title,
  icon,
  hasChanges,
  onSaveAll,
  onCancelAll,
  children,
  className = ''
}) => {
  return (
    <div className={`bg-white rounded-xl shadow-sm border border-border_color-primary p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          {icon}
          <h2 className="text-lg font-medium">{title}</h2>
        </div>
        <div className="flex gap-2">
          {hasChanges && (
            <>
              <Button text="Save All" onClick={onSaveAll} bg="black" />
              <Button text="Cancel" onClick={onCancelAll} bg="white" />
            </>
          )}
        </div>
      </div>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  )
}

export default EditableSection
