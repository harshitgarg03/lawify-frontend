import { useState, useCallback, useEffect } from 'react'

interface UseEditableFieldsProps {
  initialData: Record<string, any> | undefined
  onSave?: (data: Record<string, any>) => void
}

export const useEditableFields = ({ initialData, onSave }: UseEditableFieldsProps) => {
  const [editedData, setEditedData] = useState(initialData || {})
  const [editingFields, setEditingFields] = useState<Set<string>>(new Set())
  const [hasChanges, setHasChanges] = useState(false)

  // Update editedData when initialData changes (e.g., when API data loads)
  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      setEditedData(initialData)
      setHasChanges(false)
    }
  }, [initialData])

  const startEditing = useCallback((fieldKey: string) => {
    setEditingFields((prev) => new Set([...prev, fieldKey]))
  }, [])

  const stopEditing = useCallback((fieldKey: string) => {
    setEditingFields((prev) => {
      const newSet = new Set(prev)
      newSet.delete(fieldKey)
      return newSet
    })
  }, [])

  const updateField = useCallback(
    (fieldKey: string, value: any) => {
      setEditedData((prev) => {
        const newData = { ...prev, [fieldKey]: value }
        setHasChanges(JSON.stringify(newData) !== JSON.stringify(initialData))
        return newData
      })
      stopEditing(fieldKey)
    },
    [initialData, stopEditing]
  )

  const cancelEdit = useCallback(
    (fieldKey: string) => {
      if (initialData) {
        setEditedData((prev) => ({ ...prev, [fieldKey]: initialData[fieldKey] }))
      }
      stopEditing(fieldKey)
    },
    [initialData, stopEditing]
  )

  const saveAllChanges = useCallback(() => {
    if (onSave) {
      onSave(editedData)
    }
    setHasChanges(false)
    setEditingFields(new Set())
  }, [editedData, onSave])

  const cancelAllChanges = useCallback(() => {
    setEditedData(initialData || {})
    setEditingFields(new Set())
    setHasChanges(false)
  }, [initialData])

  const isEditing = useCallback(
    (fieldKey: string) => {
      return editingFields.has(fieldKey)
    },
    [editingFields]
  )

  return {
    editedData,
    hasChanges,
    isEditing,
    startEditing,
    updateField,
    cancelEdit,
    saveAllChanges,
    cancelAllChanges
  }
}
