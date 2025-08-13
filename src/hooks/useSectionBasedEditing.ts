import { useState, useCallback } from 'react'
import { editedInfoService, FieldChange } from '../services/editedInfoService'

interface SectionBasedEditingProps {
  basicInformationUUID?: string
  caseData: any
  onSaveSuccess?: (response: unknown) => void
  onSaveError?: (error: string) => void
}

// Define which fields belong to which section
const BASIC_INFORMATION_FIELDS = [
  'case_type',
  'case_stage',
  'filing_date',
  'registration_date',
  'filing_number',
  'registration_number'
]

const LOCAL_FIELDS = ['court_name', 'court_number']

export const useSectionBasedEditing = ({
  basicInformationUUID,
  caseData,
  onSaveSuccess,
  onSaveError
}: SectionBasedEditingProps) => {
  const [editingFields, setEditingFields] = useState<Set<string>>(new Set())
  const [isSaving, setIsSaving] = useState(false)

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

  const isEditing = useCallback(
    (fieldKey: string) => {
      return editingFields.has(fieldKey)
    },
    [editingFields]
  )

  // Helper to get the correct UUID and table name for a field
  const getFieldMetadata = (fieldKey: string) => {
    if (BASIC_INFORMATION_FIELDS.includes(fieldKey)) {
      return {
        uuid: basicInformationUUID,
        tableName: 'track__district__basic_information'
      }
    }

    if (LOCAL_FIELDS.includes(fieldKey)) {
      // These might be local fields that don't need backend saving
      // or they might need a different UUID - clarify with the team
      return {
        uuid: undefined,
        tableName: undefined
      }
    }

    return {
      uuid: undefined,
      tableName: undefined
    }
  }

  // Helper to get old value
  const getOldValue = (fieldKey: string): string => {
    return caseData?.[fieldKey] || ''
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
    async (fieldKey: string, value: string) => {
      try {
        setIsSaving(true)
        stopEditing(fieldKey)

        const { uuid, tableName } = getFieldMetadata(fieldKey)

        // If no UUID or table name, this might be a local field
        if (!uuid || !tableName) {
          console.log(`Field ${fieldKey} is local-only, skipping backend save`)
          if (onSaveSuccess) {
            onSaveSuccess({ message: 'Local field updated' })
          }
          return
        }


        const oldValue = getOldValue(fieldKey)
        const formattedValue = formatValueForAPI(fieldKey, value)

        const changes: Record<string, FieldChange> = {
          [fieldKey]: {
            old_value: String(oldValue),
            updated_value: formattedValue
          }
        }

        const payload = {
          uuid,
          changes,
          table_name: tableName
        }


        const response = await editedInfoService.saveEditedInfo(payload)

        if (response.success) {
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
    },
    [basicInformationUUID, caseData, stopEditing, onSaveSuccess, onSaveError]
  )

  const cancelEdit = useCallback(
    (fieldKey: string) => {
      stopEditing(fieldKey)
    },
    [stopEditing]
  )

  return {
    isEditing,
    startEditing,
    updateField,
    cancelEdit,
    isSaving
  }
}
