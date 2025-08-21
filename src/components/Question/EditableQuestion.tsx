import { useState } from 'react'
import { FaPen, FaCheck, FaX } from 'react-icons/fa6'
import { CrossQuestion, useCallDetails } from '@api/scribe'
import { useUpdateCrossQuestion } from '@api/crossQuestioning'
import { useToast } from '@apideck/components'

interface EditableQuestionProps {
  meetingId: string
  question: CrossQuestion
  index: number
}

const EditableQuestion = ({ meetingId, question, index }: EditableQuestionProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editedQuestion, setEditedQuestion] = useState(question.question)
  const [editedAnswer, setEditedAnswer] = useState(question.answer || '')
  const { addToast } = useToast()

  const { mutate: updateCrossQuestion, isPending: isSaving } = useUpdateCrossQuestion()
  const { refetch: refetchCallDetails } = useCallDetails(meetingId)

  const handleEditClick = () => {
    setIsEditing(true)
    setEditedQuestion(question.question)
    setEditedAnswer(question.answer || '')
  }

  const handleSave = () => {
    if (!editedQuestion.trim()) {
      addToast({
        title: 'Question Required',
        description: 'Please enter a question before saving',
        type: 'error',
        autoClose: true
      })
      return
    }

    updateCrossQuestion(
      {
        id: question.id,
        data: {
          question: editedQuestion.trim(),
          answer: editedAnswer.trim()
        }
      },
      {
        onSuccess: () => {
          addToast({
            title: 'Question Updated',
            description: 'Your cross question has been updated successfully',
            type: 'success',
            autoClose: true
          })
          setIsEditing(false)
          refetchCallDetails()
        },
        onError: () => {
          addToast({
            title: 'Error',
            description: 'Failed to update question. Please try again.',
            type: 'error',
            autoClose: true
          })
        }
      }
    )
  }

  const handleCancel = () => {
    setEditedQuestion(question.question)
    setEditedAnswer(question.answer || '')
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.metaKey) {
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }

  return (
    <div key={question.id}>
      <div className="flex items-start gap-3">
        <span className="flex-shrink-0 text-sm font-medium text-gray-500 mt-1">{index + 1}.</span>
        <div className="flex-1">
          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Question</label>
                <textarea
                  value={editedQuestion}
                  onChange={(e) => setEditedQuestion(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="w-full p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  rows={3}
                  disabled={isSaving}
                  autoFocus
                  placeholder="Enter your question..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Answer</label>
                <textarea
                  value={editedAnswer}
                  onChange={(e) => setEditedAnswer(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="w-full p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  rows={4}
                  disabled={isSaving}
                  placeholder="Enter the answer"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSave}
                  disabled={isSaving || !editedQuestion.trim()}
                  className="flex items-center gap-2 px-4 py-2 text-sm bg-black text-white rounded-full hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <FaCheck className="w-3 h-3" />
                  {isSaving ? 'Saving...' : 'Save'}
                </button>
                <button
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="flex items-center gap-2 px-4 py-2 text-sm bg-white text-black border border-black rounded-full hover:bg-gray-50 transition-colors"
                >
                  <FaX className="w-3 h-3" />
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="group">
              <div className="flex items-start justify-between">
                <p className="text-gray-900 font-medium mb-3 flex-1 pr-2">{question.question}</p>
                <button
                  onClick={handleEditClick}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-all duration-200"
                  title="Edit question"
                >
                  <FaPen className="w-3 h-3" />
                </button>
              </div>
              {question.answer ? (
                <div className="bg-gray-50 rounded-md p-3 border border-gray-100">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-700">Answer</span>
                  </div>
                  <p className="text-gray-700 text-sm leading-relaxed">{question.answer}</p>
                </div>
              ) : (
                <div className="bg-amber-50 rounded-md p-3 border border-amber-100">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                    <span className="text-sm font-medium text-amber-700">Pending Response</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default EditableQuestion
