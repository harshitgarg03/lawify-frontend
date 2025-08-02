import { useState, useCallback, useEffect } from 'react'
import { editedInfoService, FieldChange } from '../services/editedInfoService'

interface UseEditableFieldsProps {
  initialData: Record<string, any> | undefined
  uuid?: string
  tableName?: string
  onSave?: (data: Record<string, any>) => void
  onSaveSuccess?: (response: any) => void
  onSaveError?: (error: string) => void
}

export const useEditableFields = ({
  initialData,
  uuid,
  tableName,
  onSave,
  onSaveSuccess,
  onSaveError
}: UseEditableFieldsProps) => {
  const [editedData, setEditedData] = useState(initialData || {})
  const [editingFields, setEditingFields] = useState<Set<string>>(new Set())
  const [hasChanges, setHasChanges] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [originalData, setOriginalData] = useState(initialData || {})

  // Update editedData when initialData changes (e.g., when API data loads)
  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      setEditedData(initialData)
      setOriginalData(initialData)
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
        setHasChanges(JSON.stringify(newData) !== JSON.stringify(originalData))
        return newData
      })
      stopEditing(fieldKey)
    },
    [originalData, stopEditing]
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

  const saveAllChanges = useCallback(async () => {
    if (!hasChanges || isSaving) return

    setIsSaving(true)

    try {
      // Prepare changes in the required format
      const changes: Record<string, FieldChange> = {}

      Object.keys(editedData).forEach((key) => {
        const oldValue = originalData[key] || ''
        const newValue = editedData[key] || ''

        if (oldValue !== newValue) {
          changes[key] = {
            old_value: String(oldValue),
            updated_value: String(newValue)
          }
        }
      })

      // Only save if there are actual changes
      if (Object.keys(changes).length > 0 && uuid && tableName) {
        const response = await editedInfoService.saveEditedInfo({
          uuid,
          changes,
          table_name: tableName
        })

        if (response.success) {
          setOriginalData(editedData) // Update original data to new values
          setHasChanges(false)
          setEditingFields(new Set())

          if (onSaveSuccess) {
            onSaveSuccess(response.data)
          }
        } else {
          if (onSaveError) {
            onSaveError(response.message || 'Failed to save changes')
          }
        }
      }

      // Call the original onSave callback if provided
      if (onSave) {
        onSave(editedData)
      }
    } catch (error) {
      console.error('Error saving changes:', error)
      if (onSaveError) {
        onSaveError('An unexpected error occurred while saving')
      }
    } finally {
      setIsSaving(false)
    }
  }, [
    editedData,
    originalData,
    hasChanges,
    isSaving,
    uuid,
    tableName,
    onSave,
    onSaveSuccess,
    onSaveError
  ])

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
    isSaving,
    isEditing,
    startEditing,
    updateField,
    cancelEdit,
    saveAllChanges,
    cancelAllChanges
  }
}
