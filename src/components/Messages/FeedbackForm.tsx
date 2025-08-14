import { useState, useEffect } from 'react'
import { createErrorToast, createSuccessToast } from '@helpers/toast'
import { useToast } from '@apideck/components'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { FeedbackFormProps } from '@models/feedback'
import { createFeedback } from '@api/feedback'
import { useMessages } from '@hooks/useMessages'

const SCORE_OPTIONS = [1, 2, 3, 4, 5]

export const FeedbackForm = ({
  isOpen,
  onClose,
  messageId
}: Omit<FeedbackFormProps, 'userId' | 'onSubmit'>) => {
  const { clerkUserId } = useSelector((state: RootState) => state.user)
  const [overallScore, setOverallScore] = useState<number | null>(null)
  const [showDetailedFeedback, setShowDetailedFeedback] = useState(false)
  const [feedbackText, setFeedbackText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [detailedScores, setDetailedScores] = useState({
    accuracy_score: null as number | null,
    completeness_score: null as number | null,
    clarity_score: null as number | null
  })

  const { addToast } = useToast()
  const { markFeedbackReceived } = useMessages()

  // Reset form when closed and prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      document.body.style.paddingRight = '0px'
    } else {
      document.body.style.overflow = 'unset'
      document.body.style.paddingRight = '0px'

      // Reset form when closed
      setOverallScore(null)
      setShowDetailedFeedback(false)
      setFeedbackText('')
      setDetailedScores({
        accuracy_score: null,
        completeness_score: null,
        clarity_score: null
      })
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset'
      document.body.style.paddingRight = '0px'
    }
  }, [isOpen])

  const handleScoreChange = (metric: keyof typeof detailedScores, value: number) => {
    setDetailedScores((prev) => ({ ...prev, [metric]: value }))
  }

  const handleOverallScoreSelect = (score: number) => {
    setOverallScore(score)
    setShowDetailedFeedback(true)
  }

  const handleSubmit = async () => {
    if (!overallScore) return

    setIsSubmitting(true)
    try {
      const feedbackData = {
        // Core feedback data
        message_id: messageId,
        user_id: clerkUserId,
        overall_rating: overallScore,

        // Detailed feedback scores (only included if detailed feedback is enabled)
        ...(showDetailedFeedback && {
          accuracy_score: detailedScores.accuracy_score ?? undefined,
          completeness_score: detailedScores.completeness_score ?? undefined,
          clarity_score: detailedScores.clarity_score ?? undefined
        }),

        // Optional text feedback (only included if provided)
        ...(feedbackText && { feedback_text: feedbackText })
      }

      const success = await createFeedback(feedbackData)

      if (success) {
        markFeedbackReceived(messageId)
        createSuccessToast(addToast, 'Feedback submitted successfully')
        onClose()
      } else {
        createErrorToast(addToast, 'Failed to submit feedback. Please try again.')
      }
    } catch (error) {
      console.error('Error submitting feedback:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
      onClick={handleOverlayClick}
    >
      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-2xl w-[500px] max-w-[90vw]">
        <div className="p-6 space-y-6">
          <h3 className="text-lg font-semibold text-gray-900">How would you rate this response?</h3>

          {/* Core Rating */}
          <div className="flex justify-center gap-2">
            {SCORE_OPTIONS.map((score) => (
              <button
                key={score}
                onClick={() => handleOverallScoreSelect(score)}
                className={`w-10 h-10 rounded-full text-sm font-medium transition-all ${
                  overallScore === score
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {score}
              </button>
            ))}
          </div>

          {/* Detailed Feedback (shown after core rating) */}
          {showDetailedFeedback && (
            <div className="space-y-6 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-700">
                Want to help us improve? Rate these aspects (optional):
              </h4>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Accuracy</span>
                  <div className="flex gap-1">
                    {SCORE_OPTIONS.map((score) => (
                      <button
                        key={score}
                        onClick={() => handleScoreChange('accuracy_score', score)}
                        className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${
                          detailedScores.accuracy_score === score
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {score}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Completeness</span>
                  <div className="flex gap-1">
                    {SCORE_OPTIONS.map((score) => (
                      <button
                        key={score}
                        onClick={() => handleScoreChange('completeness_score', score)}
                        className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${
                          detailedScores.completeness_score === score
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {score}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Clarity</span>
                  <div className="flex gap-1">
                    {SCORE_OPTIONS.map((score) => (
                      <button
                        key={score}
                        onClick={() => handleScoreChange('clarity_score', score)}
                        className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${
                          detailedScores.clarity_score === score
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {score}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Comment Input */}
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Add a comment (optional)..."
                className="w-full px-4 py-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={3}
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !overallScore}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Submit Feedback'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
