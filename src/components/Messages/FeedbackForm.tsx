import { useState } from 'react'
import { Check } from 'lucide-react'

interface FeedbackFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (feedback: {
    feedback_type: 'positive' | 'negative'
    feedback_text?: string
    accuracy_score: number
    completeness_score: number
    clarity_score: number
  }) => Promise<void>
  initialRating: 'positive' | 'negative'
}

const SCORE_OPTIONS = [1, 2, 3, 4, 5]

export const FeedbackForm = ({ isOpen, onClose, onSubmit, initialRating }: FeedbackFormProps) => {
  const [feedbackText, setFeedbackText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [scores, setScores] = useState({
    accuracy_score: 5,
    completeness_score: 5,
    clarity_score: 5
  })

  const handleScoreChange = (metric: keyof typeof scores, value: number) => {
    setScores((prev) => ({ ...prev, [metric]: value }))
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      await onSubmit({
        feedback_type: initialRating,
        feedback_text: feedbackText,
        ...scores
      })
      setShowSuccess(true)
      setTimeout(() => {
        setShowSuccess(false)
        onClose()
      }, 2000)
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
      className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
      onClick={handleOverlayClick}
    >
      <div className="bg-white rounded-lg shadow-xl w-[500px] max-w-[90vw]">
        <div className="p-6 space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Provide Feedback</h3>

          {/* Scores */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Accuracy</span>
              <div className="flex gap-1">
                {SCORE_OPTIONS.map((score) => (
                  <button
                    key={score}
                    onClick={() => handleScoreChange('accuracy_score', score)}
                    className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${
                      scores.accuracy_score === score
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
                      scores.completeness_score === score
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
                      scores.clarity_score === score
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
            placeholder="Tell us more about your feedback..."
            className="w-full px-4 py-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={4}
          />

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
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : showSuccess ? (
                <>
                  <Check size={16} />
                  <span>Submitted</span>
                </>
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
