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
  disabled = false
}) => {
  const [editValue, setEditValue] = useState(value)

  useEffect(() => {
    setEditValue(value)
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

  if (isEditing) {
    return (
      <div className={className}>
        {label && <div className="text-sm text-gray-500 mb-1">{label}</div>}
        <div className="flex items-center gap-2">
          <div className="flex-1">
            {type === 'textarea' ? (
              <textarea
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="w-full px-3 py-2 border border-border_color-primary rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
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
                className="w-full px-3 py-2 border border-border_color-primary rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            )}
          </div>
          <div className="flex gap-1">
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
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`group flex items-center gap-2 ${className}`}>
      <div className="flex-1">
        {label && <div className="text-sm text-gray-500">{label}</div>}
        <div className="font-medium">{value || placeholder || '-'}</div>
      </div>
      {!disabled && (
        <IconButton
          icon={<FaEdit />}
          onClick={onEdit}
          size={4}
          overrideStyle="opacity-0 group-hover:opacity-100 transition-opacity text-blue-600 hover:bg-blue-50"
        />
      )}
    </div>
  )
}

export default EditableField
