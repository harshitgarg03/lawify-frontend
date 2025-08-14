import { useState, useCallback } from 'react'
import { editedInfoService, FieldChange } from '../services/editedInfoService'

interface Party {
  uuid?: string
  party_name: string
  advocate_name?: string
}

interface UsePartyEditingProps {
  petitioners: Party[]
  respondents: Party[]
  onSaveSuccess?: (response: unknown) => void
  onSaveError?: (error: string) => void
}

export const usePartyEditing = ({
  petitioners,
  respondents,
  onSaveSuccess,
  onSaveError
}: UsePartyEditingProps) => {
  console.log('🔥 usePartyEditing hook is being called!')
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

  // Helper to get party UUID from field path
  const getPartyUUID = useCallback(
    (fieldPath: string): string | undefined => {
      const [partyType, indexStr] = fieldPath.split('.')
      const index = parseInt(indexStr, 10)

      if (partyType === 'petitioners' && index >= 0 && index < petitioners.length) {
        return petitioners[index].uuid
      }
      if (partyType === 'respondents' && index >= 0 && index < respondents.length) {
        return respondents[index].uuid
      }
      return undefined
    },
    [petitioners, respondents]
  )

  // Helper to get old value from field path
  const getOldValue = useCallback(
    (fieldPath: string): string => {
      const [partyType, indexStr, fieldName] = fieldPath.split('.')
      const index = parseInt(indexStr, 10)

      let party: Party | undefined
      if (partyType === 'petitioners' && index >= 0 && index < petitioners.length) {
        party = petitioners[index]
      } else if (partyType === 'respondents' && index >= 0 && index < respondents.length) {
        party = respondents[index]
      }

      if (!party) return ''

      if (fieldName === 'party_name') return party.party_name || ''
      if (fieldName === 'advocate_name') return party.advocate_name || ''

      return ''
    },
    [petitioners, respondents]
  )

  const updateField = useCallback(
    async (fieldKey: string, value: string) => {
      console.log('🎯 PARTY_EDITING.updateField called with:', fieldKey)
      try {
        setIsSaving(true)
        stopEditing(fieldKey)

        // Get the party's UUID for this specific field
        const partyUUID = getPartyUUID(fieldKey)
        const oldValue = getOldValue(fieldKey)

        if (!partyUUID) {
          console.error('❌ Party UUID not found for field:', fieldKey)
          if (onSaveError) {
            onSaveError('Party UUID not found for field: ' + fieldKey)
          }
          return
        }

        console.log('✅ Using party UUID:', partyUUID, 'for field:', fieldKey)

        // Extract just the field name (party_name or advocate_name)
        const fieldName = fieldKey.split('.').pop()
        if (!fieldName) {
          if (onSaveError) {
            onSaveError('Invalid field path: ' + fieldKey)
          }
          return
        }

        const changes: Record<string, FieldChange> = {
          [fieldName]: {
            old_value: oldValue,
            updated_value: value
          }
        }

        const payload = {
          uuid: partyUUID,
          changes,
          table_name: 'track__district__parties'
        }

        console.log('🚀 API Payload being sent:', payload)

        const response = await editedInfoService.saveEditedInfo(payload)

        if (response.success) {
          if (onSaveSuccess) {
            onSaveSuccess(response.data)
          }
        } else {
          if (onSaveError) {
            onSaveError(response.message || 'Failed to save party changes')
          }
        }
      } catch (error) {
        console.error('Error saving party field:', error)
        if (onSaveError) {
          onSaveError('An unexpected error occurred while saving party changes')
        }
      } finally {
        setIsSaving(false)
      }
    },
    [petitioners, respondents, stopEditing, onSaveSuccess, onSaveError, getPartyUUID, getOldValue]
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
