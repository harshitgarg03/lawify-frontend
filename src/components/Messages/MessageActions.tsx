import { useState } from 'react'
import { ThumbsUp, ThumbsDown, Copy, RefreshCw } from 'lucide-react'
import { FeedbackForm } from './FeedbackForm'

interface MessageActionsProps {
  messageId: number
  onFeedbackSubmit: (feedback: {
    rating: 'positive' | 'negative'
    tags?: string[]
    comment?: string
  }) => Promise<void>
}

export const MessageActions = ({ messageId, onFeedbackSubmit }: MessageActionsProps) => {
  const [rating, setRating] = useState<'positive' | 'negative' | null>(null)
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false)
  const [showCopied, setShowCopied] = useState(false)

  const handleRatingClick = (newRating: 'positive' | 'negative') => {
    setRating(newRating)
    setIsFeedbackOpen(true)
  }

  const handleCopyClick = () => {
    navigator.clipboard.writeText(messageId.toString())
    setShowCopied(true)
    setTimeout(() => setShowCopied(false), 2000)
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

      {/* Copy Success Indicator */}
      {showCopied && (
        <div className="absolute bottom-full left-0 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded">
          Copied!
        </div>
      )}

      {/* Feedback Form */}
      <FeedbackForm
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        onSubmit={onFeedbackSubmit}
        initialRating={rating || 'positive'}
      />
    </div>
  )
}
