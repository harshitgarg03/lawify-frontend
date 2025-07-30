import { ReactNode } from 'react'

interface EditableSectionProps {
  title: string
  icon?: ReactNode
  children: ReactNode
  className?: string
}

const EditableSection: React.FC<EditableSectionProps> = ({
  title,
  icon,
  children,
  className = ''
}) => {
  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-border_color-primary p-6 ${className}`}
    >
      <div className="flex items-center gap-2 mb-6">
        {icon}
        <h2 className="text-lg font-medium">{title}</h2>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

export default EditableSection
