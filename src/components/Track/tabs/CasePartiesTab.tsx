import { useState } from 'react'
import Button from '@components/Button/Button'
import { FiUsers } from 'react-icons/fi'
import EditableField from '@components/Form/EditableField'
import AddPartyModal from '@components/Modal/AddPartyModal'

interface Party {
  party_name: string
  advocate_name?: string
}

interface CasePartiesTabProps {
  petitioners: Party[]
  respondents: Party[]
  cnrNumber?: string
  onPartiesRefresh?: () => void
  isEditing?: (field: string) => boolean
  updateField?: (field: string, value: string) => void
  cancelEdit?: (field: string) => void
  startEditing?: (field: string) => void
}

export const CasePartiesTab: React.FC<CasePartiesTabProps> = ({
  petitioners,
  respondents,
  cnrNumber = '',
  onPartiesRefresh,
  isEditing,
  updateField,
  cancelEdit,
  startEditing
}) => {
  const [showAddPartyModal, setShowAddPartyModal] = useState(false)
  const allParties = [
    ...(petitioners || []).map((p, idx) => ({ ...p, type: 'Petitioner', originalIndex: idx })),
    ...(respondents || []).map((r, idx) => ({ ...r, type: 'Respondent', originalIndex: idx }))
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Parties</h3>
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

                  {isEditing && updateField && cancelEdit && startEditing ? (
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
                  ) : (
                    <>
                      <h4 className="font-medium text-gray-900">{party.party_name}</h4>
                      {party.advocate_name && (
                        <p className="text-sm text-gray-600">Advocate: {party.advocate_name}</p>
                      )}
                    </>
                  )}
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
