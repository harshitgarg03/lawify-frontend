import { useState } from 'react'
import { ThumbsUp, ThumbsDown, Check, Copy, RefreshCw } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface MessageFeedbackProps {
  messageId: number
  onFeedbackSubmit: (feedback: {
    rating: 'positive' | 'negative'
    tags?: string[]
    comment?: string
  }) => Promise<void>
}

const FEEDBACK_TAGS = ['Helpful', 'Accurate', 'Clear', 'Not relevant']

export const MessageFeedback = ({ messageId, onFeedbackSubmit }: MessageFeedbackProps) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [rating, setRating] = useState<'positive' | 'negative' | null>(null)
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [showCopied, setShowCopied] = useState(false)

  const handleRatingClick = async (newRating: 'positive' | 'negative') => {
    setRating(newRating)
    setIsExpanded(true)
    setIsSubmitting(true)
    try {
      await onFeedbackSubmit({ rating: newRating })
      setShowSuccess(true)
      setTimeout(() => {
        setShowSuccess(false)
        setIsExpanded(false)
      }, 2000)
    } catch (error) {
      console.error('Error submitting feedback:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleTagClick = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  const handleCopyClick = () => {
    navigator.clipboard.writeText(messageId.toString())
    setShowCopied(true)
    setTimeout(() => setShowCopied(false), 2000)
  }

  const handleSubmit = async () => {
    if (!rating) return
    setIsSubmitting(true)
    try {
      await onFeedbackSubmit({
        rating,
        tags: selectedTags,
        comment
      })
      setShowSuccess(true)
      setTimeout(() => {
        setShowSuccess(false)
        setIsExpanded(false)
      }, 2000)
    } catch (error) {
      console.error('Error submitting feedback:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Action Buttons */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => handleRatingClick('positive')}
          className={`p-1.5 rounded-full transition-all hover:scale-110 hover:bg-gray-100 ${
            rating === 'positive'
              ? 'text-green-500 bg-green-50'
              : 'text-gray-400 hover:text-gray-600'
          }`}
          aria-label="Thumbs up"
        >
          <ThumbsUp size={16} />
        </button>
        <button
          onClick={() => handleRatingClick('negative')}
          className={`p-1.5 rounded-full transition-all hover:scale-110 hover:bg-gray-100 ${
            rating === 'negative' ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:text-gray-600'
          }`}
          aria-label="Thumbs down"
        >
          <ThumbsDown size={16} />
        </button>
        <button
          onClick={handleCopyClick}
          className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:scale-110 hover:bg-gray-100 transition-all"
          aria-label="Copy message"
        >
          <Copy size={16} />
        </button>
        <button
          className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:scale-110 hover:bg-gray-100 transition-all"
          aria-label="Regenerate response"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Feedback Dialog */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
          >
            <motion.div
              initial={{ y: 20 }}
              animate={{ y: 0 }}
              className="bg-white rounded-lg shadow-xl w-[400px] max-w-[90vw]"
            >
              <div className="p-6 space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Provide Feedback</h3>

                {/* Feedback Tags */}
                <div className="flex flex-wrap gap-2">
                  {FEEDBACK_TAGS.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => handleTagClick(tag)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                        selectedTags.includes(tag)
                          ? 'bg-blue-500 text-white shadow-sm'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>

                {/* Comment Input */}
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell us more about your feedback..."
                  className="w-full px-4 py-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={4}
                />

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    onClick={() => setIsExpanded(false)}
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Copy Success Indicator */}
      <AnimatePresence>
        {showCopied && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-full left-0 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded"
          >
            Copied!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
