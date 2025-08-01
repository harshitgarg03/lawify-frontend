import { useState, useEffect } from 'react'
import { FaEdit, FaSave, FaTimes } from 'react-icons/fa'
import IconButton from '@components/Button/IconButton'

interface EditableFieldProps {
  value: string
  isEditing: boolean
  onSave: (newValue: string) => void
  onCancel: () => void
  onEdit: () => void
  label?: string
  type?: 'text' | 'textarea' | 'date'
  className?: string
  placeholder?: string
  disabled?: boolean
  displayValue?: string // For showing formatted value in display mode
}

const EditableField: React.FC<EditableFieldProps> = ({
  value,
  isEditing,
  onSave,
  onCancel,
  onEdit,
  label,
  type = 'text',
  className = '',
  placeholder,
  disabled = false,
  displayValue
}) => {
  const [editValue, setEditValue] = useState(value)

  useEffect(() => {
    if (isEditing) {
      // When entering edit mode, always use the raw value (not displayValue)
      setEditValue(value)
    }
  }, [value, isEditing])

  const handleSave = () => {
    onSave(editValue)
  }

  const handleCancel = () => {
    setEditValue(value)
    onCancel()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && type !== 'textarea') {
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }

  return (
    <div className={`group relative ${className}`}>
      {label && <div className="text-sm text-gray-500 mb-1">{label}</div>}
      <div className="relative min-h-[42px]">
        <div className="absolute inset-0 pr-20">
          {isEditing ? (
            type === 'textarea' ? (
              <textarea
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="w-full h-full px-3 py-2 border border-border_color-primary rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={3}
                autoFocus
              />
            ) : (
              <input
                type={type}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="w-full h-full px-3 py-2 border border-border_color-primary rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            )
          ) : (
            <div className="w-full min-h-full px-3 py-2 border border-transparent rounded-md flex items-center font-medium">
              <span className="whitespace-nowrap overflow-hidden text-ellipsis">
                {displayValue || value || placeholder || '-'}
              </span>
            </div>
          )}
        </div>
        <div className="absolute right-0 top-0 h-full w-16 flex items-center justify-end gap-1">
          {isEditing ? (
            <>
              <IconButton
                icon={<FaSave />}
                onClick={handleSave}
                size={4}
                overrideStyle="text-green-600 hover:bg-green-50"
              />
              <IconButton
                icon={<FaTimes />}
                onClick={handleCancel}
                size={4}
                overrideStyle="text-red-600 hover:bg-red-50"
              />
            </>
          ) : (
            !disabled && (
              <IconButton
                icon={<FaEdit />}
                onClick={onEdit}
                size={4}
                overrideStyle="opacity-0 group-hover:opacity-100 transition-opacity text-blue-600 hover:bg-blue-50"
              />
            )
          )}
        </div>
      </div>
    </div>
  )
}

export default EditableField
