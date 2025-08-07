import { useState, useCallback, useEffect, useRef } from 'react'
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

  // Track if we've initialized with data to prevent unnecessary updates
  const initializedRef = useRef(false)
  const lastInitialDataRef = useRef<Record<string, any> | undefined>(undefined)

  // Update editedData when initialData changes (e.g., when API data loads)
  useEffect(() => {
    // Skip if initialData hasn't actually changed or is empty
    if (!initialData || Object.keys(initialData).length === 0) {
      return
    }

    // Skip if this is the same data we already processed
    if (
      lastInitialDataRef.current &&
      JSON.stringify(lastInitialDataRef.current) === JSON.stringify(initialData)
    ) {
      return
    }

    // console.log('🔄 useEffect triggered with initialData:', initialData)
    // console.log('🔄 Setting editedData and originalData to:', initialData)
    setEditedData(initialData)
    setOriginalData(initialData)
    setHasChanges(false)

    // Track that we've initialized and store the data
    initializedRef.current = true
    lastInitialDataRef.current = initialData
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

  // Helper function to format date values for API in dd-mm-yyyy format
  const formatValueForAPI = (fieldKey: string, value: any): string => {
    // Check if this is a date field
    if (fieldKey.includes('date') && value) {
      try {
        // If it's already in dd-mm-yyyy format, keep it
        if (typeof value === 'string' && /^\d{2}-\d{2}-\d{4}$/.test(value)) {
          return value
        }
        // Convert from yyyy-mm-dd (HTML date input) to dd-mm-yyyy
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
          const [year, month, day] = value.split('-')
          return `${day}-${month}-${year}`
        }
        // Handle other date formats
        const date = new Date(value)
        if (!isNaN(date.getTime())) {
          const day = date.getDate().toString().padStart(2, '0')
          const month = (date.getMonth() + 1).toString().padStart(2, '0')
          const year = date.getFullYear()
          return `${day}-${month}-${year}`
        }
      } catch (error) {
        console.warn('Error formatting date:', error)
      }
    }
    return String(value)
  }

  const updateField = useCallback(
    async (fieldKey: string, value: any) => {
      // console.log('🎯 updateField called with:', { fieldKey, value })
      // console.log('🎯 Current hook state:', {
      //   uuid,
      //   tableName,
      //   hasUuid: !!uuid,
      //   hasTableName: !!tableName
      // })

      // Update the local state first
      setEditedData((prev) => {
        // console.log('🎯 Updating local state with:', { fieldKey, value, prevData: prev })
        const newData = setNestedValue(prev, fieldKey, value)
        // console.log('🎯 New local state:', newData)
        setHasChanges(JSON.stringify(newData) !== JSON.stringify(originalData))
        return newData
      })
      stopEditing(fieldKey)

      // If we have backend integration configured, save the individual field change
      // console.log('🔍 Backend integration check:', {
      //   uuid,
      //   tableName,
      //   hasUuid: !!uuid,
      //   hasTableName: !!tableName,
      //   uuidLength: uuid?.length,
      //   uuidFormat: uuid
      // })

      // API calls enabled - testing backend integration
      // console.log('✅ API calls enabled for backend integration')

      if (uuid && tableName) {
        try {
          setIsSaving(true)

          // console.log('🔧 Preparing to save field:', fieldKey)
          // console.log('🔧 UUID:', uuid)
          // console.log('🔧 Table Name:', tableName)
          // console.log('🔧 Original Data:', originalData)

          const oldValue = getNestedValue(originalData, fieldKey) || ''
          const formattedValue = formatValueForAPI(fieldKey, value)
          // console.log('🔧 Old Value:', oldValue)
          // console.log('🔧 New Value:', value)
          // console.log('🔧 Formatted Value:', formattedValue)

          const changes: Record<string, FieldChange> = {
            [fieldKey]: {
              old_value: String(oldValue),
              updated_value: formattedValue
            }
          }

          // console.log('🔧 Changes object:', changes)
          // console.log('🔧 About to call API with payload:', {
          //   uuid,
          //   changes,
          //   table_name: tableName
          // })

          const response = await editedInfoService.saveEditedInfo({
            uuid,
            changes,
            table_name: tableName
          })

          // console.log('🔧 API Response received:', response)

          if (response.success) {
            // Update original data to reflect the saved change
            setOriginalData((prev) => {
              const updated = setNestedValue(prev, fieldKey, value)
              // console.log('🔧 Updated original data:', updated)
              return updated
            })

            // console.log('🔧 Current edited data after save:', editedData)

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
      // console.log('🚫 cancelEdit called for field:', fieldKey)
      if (originalData) {
        const originalValue = getNestedValue(originalData, fieldKey)
        // console.log('🚫 Reverting to original value:', originalValue)
        setEditedData((prev) => {
          const reverted = setNestedValue(prev, fieldKey, originalValue)
          // console.log('🚫 Reverted data:', reverted)
          return reverted
        })
      }
      stopEditing(fieldKey)
    },
    [originalData, stopEditing]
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
