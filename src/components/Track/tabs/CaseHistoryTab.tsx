import { useState } from 'react'
import Button from '@components/Button/Button'
import { FiFileText, FiEdit3, FiSave, FiX } from 'react-icons/fi'
import AddHearingModal from '@components/Modal/AddHearingModal'
import { saveHistoryNote } from '@api/historyNotes'

interface CaseHistoryTabProps {
  history: Array<{
    judge: string
    purpose: string
    hearing_date: string
    business_date: string
    uuid?: string
    notes?: string
  }>
  cnrNumber?: string
  onHistoryRefresh?: () => void
}

export const CaseHistoryTab: React.FC<CaseHistoryTabProps> = ({
  history,
  cnrNumber = '',
  onHistoryRefresh
}) => {
  const [showAddHearingModal, setShowAddHearingModal] = useState(false)
  const [editingNoteIndex, setEditingNoteIndex] = useState<number | null>(null)
  const [noteTexts, setNoteTexts] = useState<Record<number, string>>({})
  const [savingNote, setSavingNote] = useState<Record<number, boolean>>({})

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Case History</h3>
        <div className="flex gap-2">
          <Button text="Add Hearing" onClick={() => setShowAddHearingModal(true)} bg="black" />
        </div>
      </div>
      {history && history.length > 0 ? (
        <div className="space-y-3">
          {history.map((hearing, index) => {
            const isEditingNote = editingNoteIndex === index
            const currentNoteText = noteTexts[index] || hearing.notes || ''
            const isSaving = savingNote[index]

            const handleStartEdit = (index: number) => {
              const currentNotes = hearing.notes || ''
              setEditingNoteIndex(index)
              setNoteTexts((prev) => ({ ...prev, [index]: currentNotes }))
            }

            const handleSaveNote = async (index: number) => {
              setSavingNote((prev) => ({ ...prev, [index]: true }))
              try {
                if (hearing.uuid) {
                  const oldNotes = hearing.notes || ''
                  const newNotes = noteTexts[index] || ''
                  await saveHistoryNote(hearing.uuid, newNotes, oldNotes)
                  
                  // Update the hearing object with new note locally
                  hearing.notes = newNotes
                  setEditingNoteIndex(null)
                  
                  // Refresh the parent data to ensure backend sync
                  if (onHistoryRefresh) {
                    onHistoryRefresh()
                  }
                } else {
                  console.warn('No UUID available for hearing, cannot save note')
                }
              } catch (error) {
                console.error('Failed to save note:', error)
              } finally {
                setSavingNote((prev) => ({ ...prev, [index]: false }))
              }
            }

            const handleCancelEdit = () => {
              setEditingNoteIndex(null)
              setNoteTexts((prev) => {
                const { [index]: removed, ...rest } = prev
                return rest
              })
            }

            return (
              <div
                key={index}
                className="bg-white border border-border_color-primary rounded-lg p-4"
              >
                <div className="flex gap-4">
                  {/* Left side - Hearing details */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-medium text-gray-900">{hearing.purpose}</h4>
                      <span className="text-sm text-gray-500">{hearing.hearing_date}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">Judge: {hearing.judge}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Business Date: {hearing.business_date}
                    </p>
                  </div>

                  {/* Right side - Notes section */}
                  <div className="flex-1 max-w-md">
                    <div className="bg-gray-50 rounded-md p-3">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-gray-700">Notes:</p>
                        {!isEditingNote && (
                          <button
                            onClick={() => handleStartEdit(index)}
                            className="text-gray-500 hover:text-primary-600 p-1 rounded transition-colors"
                            title="Edit note"
                          >
                            <FiEdit3 size={14} />
                          </button>
                        )}
                      </div>

                      {isEditingNote ? (
                        <div className="space-y-2">
                          <textarea
                            value={noteTexts[index] || ''}
                            onChange={(e) =>
                              setNoteTexts((prev) => ({ ...prev, [index]: e.target.value }))
                            }
                            className="w-full text-sm border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                            rows={3}
                            placeholder="Add your note here..."
                            disabled={isSaving}
                          />
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={handleCancelEdit}
                              className="text-gray-500 hover:text-gray-700 p-1 rounded transition-colors"
                              disabled={isSaving}
                              title="Cancel"
                            >
                              <FiX size={14} />
                            </button>
                            <button
                              onClick={() => handleSaveNote(index)}
                              className="text-primary-600 hover:text-primary-700 p-1 rounded transition-colors disabled:opacity-50"
                              disabled={isSaving}
                              title="Save note"
                            >
                              {isSaving ? (
                                <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-primary-600"></div>
                              ) : (
                                <FiSave size={14} />
                              )}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          {currentNoteText ? (
                            <p className="text-sm text-gray-600 whitespace-pre-wrap">
                              {currentNoteText}
                            </p>
                          ) : (
                            <p className="text-sm text-gray-400 italic">No notes added yet</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <FiFileText className="mx-auto text-gray-400 text-3xl mb-2" />
          <p className="text-gray-600">No hearings available</p>
          <p className="text-sm text-gray-500 mt-1">
            Case hearing history will appear here when available
          </p>
        </div>
      )}

      {/* Add Hearing Modal */}
      <AddHearingModal
        isOpen={showAddHearingModal}
        onClose={() => setShowAddHearingModal(false)}
        cnrNumber={cnrNumber}
        onHearingAdded={onHistoryRefresh}
      />
    </div>
  )
}
