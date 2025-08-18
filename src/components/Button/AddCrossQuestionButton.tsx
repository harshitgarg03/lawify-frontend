import { useState } from 'react'
import { FaPlus, FaX } from 'react-icons/fa6'
import { useCreateCrossQuestion } from '@api/crossQuestioning'
import { useToast } from '@apideck/components'
import { useCallDetails } from '@api/scribe'

interface AddCrossQuestionButtonProps {
  meetingId: string
}

const AddCrossQuestionButton = ({ meetingId }: AddCrossQuestionButtonProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const { addToast } = useToast()

  const { mutate: createCrossQuestion, isPending } = useCreateCrossQuestion()
  const { refetch: refetchCallDetails } = useCallDetails(meetingId)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!question.trim()) {
      addToast({
        title: 'Question Required',
        description: 'Please enter a question before submitting',
        type: 'error',
        autoClose: true
      })
      return
    }

    createCrossQuestion(
      {
        meeting_id: meetingId,
        question: question.trim(),
        answer: answer.trim() || undefined
      },
      {
        onSuccess: () => {
          addToast({
            title: 'Question Added',
            description: 'Your cross question has been added successfully',
            type: 'success',
            autoClose: true
          })
          setQuestion('')
          setAnswer('')
          setIsModalOpen(false)
          refetchCallDetails()
        },
        onError: () => {
          addToast({
            title: 'Error',
            description: 'Failed to add question. Please try again.',
            type: 'error',
            autoClose: true
          })
        }
      }
    )
  }

  const handleClose = () => {
    setQuestion('')
    setAnswer('')
    setIsModalOpen(false)
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleClose()
    }
  }

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="flex items-center gap-2 px-4 py-2 text-sm bg-white text-black border border-black rounded-full hover:bg-gray-50 transition-colors"
      >
        <FaPlus className="w-4 h-4" />
        Add Question
      </button>

      {/* Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={handleBackdropClick}
        >
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Add Cross Question</h3>
              <button
                onClick={handleClose}
                disabled={isPending}
                className="p-1 hover:bg-gray-100 rounded-md transition-colors"
              >
                <FaX className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Question</label>
                  <textarea
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Enter your cross question..."
                    className="w-full p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    rows={3}
                    disabled={isPending}
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Answer</label>
                  <textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Enter the answer"
                    className="w-full p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    rows={4}
                    disabled={isPending}
                  />
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center gap-3 justify-end">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={isPending}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending || !question.trim()}
                  className="px-6 py-2 text-sm bg-white text-black border border-black rounded-full hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isPending ? 'Adding...' : 'Add Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default AddCrossQuestionButton
