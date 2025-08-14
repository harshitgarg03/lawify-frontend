// import Button from '@components/Button/Button'
import { FiUsers } from 'react-icons/fi'
import EditableField from '@components/Form/EditableField'
import { useState, useCallback } from 'react'
import { editedInfoService } from '../../../services/editedInfoService'

interface Party {
  uuid?: string
  party_name: string
  advocate_name?: string
}

interface CasePartiesTabProps {
  petitioners: Party[]
  respondents: Party[]
  isEditing?: (field: string) => boolean
  updateField?: (field: string, value: string) => void
  cancelEdit?: (field: string) => void
  startEditing?: (field: string) => void
}

export const CasePartiesTab: React.FC<CasePartiesTabProps> = ({ petitioners, respondents }) => {
  const [editingFields, setEditingFields] = useState<Set<string>>(new Set())
  const [isSaving, setIsSaving] = useState(false)

  // Simple editing state management
  const isEditingField = useCallback(
    (fieldKey: string) => {
      return editingFields.has(fieldKey)
    },
    [editingFields]
  )

  const startEditingField = useCallback((fieldKey: string) => {
    setEditingFields((prev) => new Set([...prev, fieldKey]))
  }, [])

  const stopEditingField = useCallback((fieldKey: string) => {
    setEditingFields((prev) => {
      const newSet = new Set(prev)
      newSet.delete(fieldKey)
      return newSet
    })
  }, [])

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

      try {
        setIsSaving(true)
        stopEditingField(fieldKey)

        const oldValue = fieldName === 'party_name' ? party.party_name : party.advocate_name || ''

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

        console.log('🚀 DIRECT PARTY API Payload:', payload)

        const response = await editedInfoService.saveEditedInfo(payload)

        if (response.success) {
          console.log('✅ Party field saved successfully')
          // Optionally trigger a refresh here
        } else {
          console.error('❌ Failed to save party field:', response.message)
        }
      } catch (error) {
        console.error('❌ Error saving party field:', error)
      } finally {
        setIsSaving(false)
      }
    },
    [petitioners, respondents, stopEditingField]
  )

  const cancelEditField = useCallback(
    (fieldKey: string) => {
      stopEditingField(fieldKey)
    },
    [stopEditingField]
  )

  const allParties = [
    ...(petitioners || []).map((p, idx) => ({ ...p, type: 'Petitioner', originalIndex: idx })),
    ...(respondents || []).map((r, idx) => ({ ...r, type: 'Respondent', originalIndex: idx }))
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Parties {isSaving && '(Saving...)'}</h3>
        {/* <Button text="Add Party" onClick={() => {}} bg="black" /> */}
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
    </div>
  )
}
