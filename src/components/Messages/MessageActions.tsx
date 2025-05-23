import { useState } from 'react'
import { ThumbsUp, ThumbsDown, Copy, RefreshCw } from 'lucide-react'
import { FeedbackForm } from './FeedbackForm'

interface MessageActionsProps {
  messageId: number
  feedback_given: boolean
}

export const MessageActions = ({ messageId, feedback_given }: MessageActionsProps) => {
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false)
  const [showCopied, setShowCopied] = useState(false)

  const handleFeedbackClick = () => {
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
        {!feedback_given && (
          <>
            <button
              onClick={handleFeedbackClick}
              className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:scale-110 hover:bg-gray-100 transition-all"
              aria-label="Rate response positively"
            >
              <ThumbsUp size={16} />
            </button>
            <button
              onClick={handleFeedbackClick}
              className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:scale-110 hover:bg-gray-100 transition-all"
              aria-label="Rate response negatively"
            >
              <ThumbsDown size={16} />
            </button>
          </>
        )}

        {/* Copy */}
        <button
          onClick={handleCopyClick}
          className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:scale-110 hover:bg-gray-100 transition-all"
          aria-label="Copy message"
        >
          <Copy size={16} />
        </button>

        {/* Regenerate */}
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
        messageId={messageId}
      />
    </div>
  )
}
