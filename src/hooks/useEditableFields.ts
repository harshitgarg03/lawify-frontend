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

  // Helper function to set nested object values
  const setNestedValue = (obj: any, path: string, value: any) => {
    const keys = path.split('.')
    const newObj = { ...obj }
    let current = newObj

    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i]
      const isArrayIndex = !isNaN(Number(key))

      if (current[key] === undefined) {
        current[key] = isArrayIndex ? [] : {}
      } else if (Array.isArray(current[key])) {
        current[key] = [...current[key]]
      } else {
        current[key] = { ...current[key] }
      }
      current = current[key]
    }

    const lastKey = keys[keys.length - 1]
    current[lastKey] = value
    return newObj
  }

  // Helper function to get nested object values
  const getNestedValue = (obj: any, path: string) => {
    const keys = path.split('.')
    let current = obj

    for (const key of keys) {
      if (current === undefined || current === null) {
        return undefined
      }
      current = current[key]
    }

    return current
  }

  const updateField = useCallback(
    async (fieldKey: string, value: any) => {
      console.log('🎯 updateField called with:', { fieldKey, value })
      console.log('🎯 Current hook state:', {
        uuid,
        tableName,
        hasUuid: !!uuid,
        hasTableName: !!tableName
      })

      // Update the local state first
      setEditedData((prev) => {
        const newData = setNestedValue(prev, fieldKey, value)
        setHasChanges(JSON.stringify(newData) !== JSON.stringify(originalData))
        return newData
      })
      stopEditing(fieldKey)

      // If we have backend integration configured, save the individual field change
      console.log('🔍 Backend integration check:', {
        uuid,
        tableName,
        hasUuid: !!uuid,
        hasTableName: !!tableName,
        uuidLength: uuid?.length,
        uuidFormat: uuid
      })

      if (uuid && tableName) {
        try {
          setIsSaving(true)

          console.log('🔧 Preparing to save field:', fieldKey)
          console.log('🔧 UUID:', uuid)
          console.log('🔧 Table Name:', tableName)
          console.log('🔧 Original Data:', originalData)

          const oldValue = getNestedValue(originalData, fieldKey) || ''
          console.log('🔧 Old Value:', oldValue)
          console.log('🔧 New Value:', value)

          const changes: Record<string, FieldChange> = {
            [fieldKey]: {
              old_value: String(oldValue),
              updated_value: String(value)
            }
          }

          console.log('🔧 Changes object:', changes)
          console.log('🔧 About to call API with payload:', {
            uuid,
            changes,
            table_name: tableName
          })

          const response = await editedInfoService.saveEditedInfo({
            uuid,
            changes,
            table_name: tableName
          })

          console.log('🔧 API Response received:', response)

          if (response.success) {
            // Update original data to reflect the saved change
            setOriginalData((prev) => setNestedValue(prev, fieldKey, value))

            if (onSaveSuccess) {
              onSaveSuccess(response.data)
            }
          } else {
            if (onSaveError) {
              onSaveError(response.message || 'Failed to save changes')
            }
          }
        } catch (error) {
          console.error('Error saving field:', error)
          if (onSaveError) {
            onSaveError('An unexpected error occurred while saving')
          }
        } finally {
          setIsSaving(false)
        }
      }

      // Call the original onSave callback if provided
      if (onSave) {
        onSave({ [fieldKey]: value })
      }
    },
    [originalData, stopEditing, uuid, tableName, onSave, onSaveSuccess, onSaveError]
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
