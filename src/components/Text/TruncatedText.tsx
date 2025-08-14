import React from 'react'
import { useAppDispatch } from '@redux/store'
import { showContentModal } from '@redux/slices/modalSlice'

interface TruncatedTextProps {
  content: string
  maxLength?: number
  title?: string
  className?: string
  stripHashtags?: boolean
}

const TruncatedText: React.FC<TruncatedTextProps> = ({
  content,
  maxLength = 200,
  title = 'View Content',
  className = '',
  stripHashtags = false
}) => {
  const dispatch = useAppDispatch()

  // Return empty if no content
  if (!content || content.trim().length === 0) {
    return null
  }

  // Strip hashtags from display text if requested, but preserve original for modal
  const processedContent = stripHashtags ? content.replace(/#+\s*/g, '') : content
  const shouldTruncate = processedContent.length > maxLength
  const displayText = shouldTruncate
    ? processedContent.substring(0, maxLength).trim() + '...'
    : processedContent

  const handleViewMore = () => {
    dispatch(showContentModal({ title, content }))
  }

  return (
    <div className={className}>
      <span>{displayText}</span>
      {shouldTruncate && (
        <button
          onClick={handleViewMore}
          className="ml-2 text-indigo-600 hover:text-indigo-800 text-sm font-medium hover:underline transition-colors"
        >
          View more
        </button>
      )}
    </div>
  )
}

export default TruncatedText
