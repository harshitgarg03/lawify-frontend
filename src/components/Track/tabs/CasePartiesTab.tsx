import { useState, useCallback, useEffect } from 'react'
import Button from '@components/Button/Button'
import { FiUsers } from 'react-icons/fi'
import EditableField from '@components/Form/EditableField'
import AddPartyModal from '@components/Modal/AddPartyModal'
import { editedInfoService } from '../../../services/editedInfoService'

interface Party {
  uuid?: string
  party_name: string
  advocate_name?: string
}

interface CasePartiesTabProps {
  petitioners: Party[]
  respondents: Party[]
  cnrNumber?: string
  onPartiesRefresh?: () => void
  useOptimisticUpdates?: boolean // New prop to toggle between approaches
}

export const CasePartiesTab: React.FC<CasePartiesTabProps> = ({
  petitioners,
  respondents,
  cnrNumber = '',
  onPartiesRefresh,
  useOptimisticUpdates = true // Default to optimistic updates
}) => {
  const [showAddPartyModal, setShowAddPartyModal] = useState(false)
  const [editingFields, setEditingFields] = useState<Set<string>>(new Set())
  const [isSaving, setIsSaving] = useState(false)
  const [showSaved, setShowSaved] = useState(false)
  
  // Local state for optimistic updates
  const [localPetitioners, setLocalPetitioners] = useState<Party[]>(petitioners)
  const [localRespondents, setLocalRespondents] = useState<Party[]>(respondents)

  // Sync local state with props when they change
  useEffect(() => {
    setLocalPetitioners(petitioners)
  }, [petitioners])

  useEffect(() => {
    setLocalRespondents(respondents)
  }, [respondents])

  // Simple editing state management
  const isEditingField = useCallback(
    (fieldKey: string) => {
      return editingFields.has(fieldKey)
    },
    [editingFields]
  )

  const startEditingField = useCallback((fieldKey: string) => {
    setEditingFields((prev) => new Set(Array.from(prev).concat(fieldKey)))
  }, [])

  const stopEditingField = useCallback((fieldKey: string) => {
    setEditingFields((prev) => {
      const newArray = Array.from(prev).filter(key => key !== fieldKey)
      return new Set(newArray)
    })
  }, [])

  // Optimistically update local state
  const updateLocalPartyField = useCallback(
    (fieldKey: string, value: string) => {
      const [partyType, indexStr, fieldName] = fieldKey.split('.')
      const index = parseInt(indexStr, 10)

      if (partyType === 'petitioners') {
        setLocalPetitioners(prev => 
          prev.map((party, idx) => 
            idx === index 
              ? { ...party, [fieldName]: value }
              : party
          )
        )
      } else if (partyType === 'respondents') {
        setLocalRespondents(prev => 
          prev.map((party, idx) => 
            idx === index 
              ? { ...party, [fieldName]: value }
              : party
          )
        )
      }
    },
    []
  )

  // Revert optimistic update (fallback for errors)
  const revertLocalPartyField = useCallback(
    (fieldKey: string, originalValue: string) => {
      updateLocalPartyField(fieldKey, originalValue)
    },
    [updateLocalPartyField]
  )

  // Direct party field update with correct UUID
  const updatePartyField = useCallback(
    async (fieldKey: string, value: string) => {
      console.log('🎯 DIRECT PARTY UPDATE called with:', fieldKey, value)

      // Parse the field key to get party info
      const [partyType, indexStr, fieldName] = fieldKey.split('.')
      const index = parseInt(indexStr, 10)

      let party: Party | undefined
      if (partyType === 'petitioners' && index >= 0 && index < petitioners.length) {
        party = petitioners[index]
      } else if (partyType === 'respondents' && index >= 0 && index < respondents.length) {
        party = respondents[index]
      }

      if (!party || !party.uuid) {
        console.error('❌ Party or UUID not found for field:', fieldKey)
        return
      }

      console.log('✅ Using party UUID:', party.uuid, 'for field:', fieldKey)

      const oldValue = fieldName === 'party_name' ? party.party_name : party.advocate_name || ''
      
      if (useOptimisticUpdates) {
        // OPTIMISTIC UPDATE: Update UI immediately
        updateLocalPartyField(fieldKey, value)
        stopEditingField(fieldKey)
      } else {
        // TRADITIONAL: Wait for API response
        stopEditingField(fieldKey)
      }

      try {
        setIsSaving(true)

        const changes = {
          [fieldName]: {
            old_value: oldValue,
            updated_value: value
          }
        }

        const payload = {
          uuid: party.uuid,
          changes,
          table_name: 'track__district__parties'
        }

        console.log('🚀 OPTIMISTIC PARTY API Payload:', payload)

        const response = await editedInfoService.saveEditedInfo(payload)

        if (response.success) {
          console.log('✅ Party field saved successfully')
          
          // Show "Saved!" indicator
          setShowSaved(true)
          setTimeout(() => setShowSaved(false), 1000)
          
          if (onPartiesRefresh) {
            onPartiesRefresh()
          }
        } else {
          console.error('❌ Failed to save party field:', response.message)
          if (useOptimisticUpdates) {
            // REVERT: Restore original value on API failure
            revertLocalPartyField(fieldKey, oldValue)
          }
          startEditingField(fieldKey) // Re-enable editing
        }
      } catch (error) {
        console.error('❌ Error saving party field:', error)
        if (useOptimisticUpdates) {
          // REVERT: Restore original value on network error
          revertLocalPartyField(fieldKey, oldValue)
        }
        startEditingField(fieldKey) // Re-enable editing
      } finally {
        setIsSaving(false)
      }
    },
    [petitioners, respondents, stopEditingField, updateLocalPartyField, revertLocalPartyField, startEditingField, onPartiesRefresh]
  )

  const cancelEditField = useCallback(
    (fieldKey: string) => {
      stopEditingField(fieldKey)
    },
    [stopEditingField]
  )

  const allParties = [
    ...((useOptimisticUpdates ? localPetitioners : petitioners) || []).map((p, idx) => ({ ...p, type: 'Petitioner', originalIndex: idx })),
    ...((useOptimisticUpdates ? localRespondents : respondents) || []).map((r, idx) => ({ ...r, type: 'Respondent', originalIndex: idx }))
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">
          Parties 
          {isSaving && <span className="text-sm text-blue-600 ml-2">(Saving...)</span>}
          {showSaved && <span className="text-sm text-green-600 ml-2">(Saved!)</span>}
        </h3>
        <Button text="Add Party" onClick={() => setShowAddPartyModal(true)} bg="black" />
      </div>
      {allParties.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allParties.map((party, index) => (
            <div key={index} className="bg-white border border-border_color-primary rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        party.type === 'Petitioner'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {party.type}
                    </span>
                  </div>

                  <>
                    <EditableField
                      value={party.party_name || ''}
                      isEditing={isEditingField(
                        `${party.type.toLowerCase()}s.${party.originalIndex}.party_name`
                      )}
                      onSave={(value: string) =>
                        updatePartyField(
                          `${party.type.toLowerCase()}s.${party.originalIndex}.party_name`,
                          value
                        )
                      }
                      onCancel={() =>
                        cancelEditField(
                          `${party.type.toLowerCase()}s.${party.originalIndex}.party_name`
                        )
                      }
                      onEdit={() =>
                        startEditingField(
                          `${party.type.toLowerCase()}s.${party.originalIndex}.party_name`
                        )
                      }
                      label="Party Name"
                    />

                    <EditableField
                      value={party.advocate_name || ''}
                      isEditing={isEditingField(
                        `${party.type.toLowerCase()}s.${party.originalIndex}.advocate_name`
                      )}
                      onSave={(value: string) =>
                        updatePartyField(
                          `${party.type.toLowerCase()}s.${party.originalIndex}.advocate_name`,
                          value
                        )
                      }
                      onCancel={() =>
                        cancelEditField(
                          `${party.type.toLowerCase()}s.${party.originalIndex}.advocate_name`
                        )
                      }
                      onEdit={() =>
                        startEditingField(
                          `${party.type.toLowerCase()}s.${party.originalIndex}.advocate_name`
                        )
                      }
                      label="Advocate Name"
                    />
                  </>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <FiUsers className="mx-auto text-gray-400 text-3xl mb-2" />
          <p className="text-gray-600">No parties added</p>
          <p className="text-sm text-gray-500 mt-1">Petitioners and respondents will appear here</p>
        </div>
      )}

      {/* Add Party Modal */}
      <AddPartyModal
        isOpen={showAddPartyModal}
        onClose={() => setShowAddPartyModal(false)}
        cnrNumber={cnrNumber}
        onPartyAdded={onPartiesRefresh}
      />
    </div>
  )
}
