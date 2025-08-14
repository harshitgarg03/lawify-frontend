import MarkdownRenderer from '@components/Text/MarkdownRenderer'
import { SimpleMessage } from '@models/messages'
import { useState, useEffect } from 'react'
import { FaTimes, FaRegFileAlt } from 'react-icons/fa'
import IconButton from '@components/Button/IconButton'
import Button from '@components/Button/Button'
import { MessageActions } from './MessageActions'
interface RenderMessageProps {
  message: SimpleMessage
  isUser: boolean
}

// A wrapper for MarkdownRenderer with compact spacing
const CompactMarkdown = ({ content }: { content: string }) => {
  return (
    <div className="compact-markdown [&_.prose]:!mb-0 [&_p]:!mb-1">
      <MarkdownRenderer markdownContent={content} />
    </div>
  )
}

interface DocumentPopupProps {
  isOpen: boolean
  onClose: () => void
  title: string
  content: string
}

const DocumentPopup = ({ isOpen, onClose, title, content }: DocumentPopupProps) => {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      document.body.style.paddingRight = '0px'
    } else {
      document.body.style.overflow = 'unset'
      document.body.style.paddingRight = '0px'
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset'
      document.body.style.paddingRight = '0px'
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only close if the click is directly on the overlay (not its children)
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
      onClick={handleOverlayClick}
    >
      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="font-semibold text-lg">
            <MarkdownRenderer markdownContent={title} />
          </h3>
          <IconButton icon={<FaTimes />} onClick={onClose} size={5} />
        </div>
        <div className="p-6 overflow-y-auto flex-1">
          <MarkdownRenderer markdownContent={content} />
        </div>
        <div className="p-4 border-t border-gray-200 flex justify-end">
          <Button text="Close" onClick={onClose} bg="white" overrideStyle="px-6" />
        </div>
      </div>
    </div>
  )
}

interface MessageWithCaseContentProps {
  message: SimpleMessage
  messageContent: string
}

const MessageWithCaseContent = ({ message, messageContent }: MessageWithCaseContentProps) => {
  const [isDocumentOpen, setIsDocumentOpen] = useState(false)

  // Extract document title and short description from doc_content
  const getDocumentPreview = () => {
    const content = message?.doc_content ?? ''
    const lines = content.split('\n').filter((line) => line.trim().length > 0)
    const title = lines[0]?.replace(/^#+\s*/, '') || 'Document'

    // Get first paragraph that's not a heading as description
    let description = ''
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].startsWith('#')) {
        description = lines[i]
        break
      }
    }

    if (description.length > 100) {
      description = description.substring(0, 100) + '...'
    }
    return { title, description }
  }

  const { title, description } = getDocumentPreview()

  return (
    <>
      {/* Message content */}
      <div className="ml-2">
        <MarkdownRenderer markdownContent={messageContent} />
      </div>

      {/* Document Preview */}
      <div className="mt-4">
        <div
          className="border border-border_color-primary rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition-colors"
          onClick={() => setIsDocumentOpen(true)}
        >
          <div className="flex items-stretch gap-3">
            <div className="flex items-center text-text_color-secondary mx-2">
              <FaRegFileAlt size={24} className="h-full w-auto" />
            </div>
            <div className="flex-1">
              <div className="font-medium text-gray-800">
                <CompactMarkdown content={title} />
              </div>
              <div className="text-sm text-gray-600 mt-1">
                <CompactMarkdown content={description} />
              </div>
              <div className="mt-2 text-xs text-blue-600">Click to view document</div>
            </div>
          </div>
        </div>
      </div>

      {/* Document Popup */}
      <DocumentPopup
        isOpen={isDocumentOpen}
        onClose={() => setIsDocumentOpen(false)}
        title={title}
        content={message?.doc_content ?? ''}
      />
    </>
  )
}

const RenderMessage = ({ message, isUser }: RenderMessageProps) => {
  const justify = isUser ? 'justify-end' : 'justify-start'
  const messageBoxStyling = isUser
    ? 'bg-bg_color-messagebox mr-2 ml-auto px-6 py-4 rounded-3xl'
    : ''

  return (
    <div className={`fade-up mb-12 flex ${justify}`}>
      <div className={`flex flex-col ${isUser ? 'max-w-[70%]' : ''}`}>
        {(() => {
          // User message
          if (isUser) {
            return <div className={`${messageBoxStyling}`}>{(message?.content ?? '').trim()}</div>
          }

          // AI message with case content
          if (message?.doc_content && message.doc_content.length > 0) {
            return (
              <MessageWithCaseContent message={message} messageContent={message?.content || ''} />
            )
          }

          // Regular AI message
          return (
            <div className="flex flex-col">
              <div className={`${messageBoxStyling}`}>
                <MarkdownRenderer markdownContent={message?.content || ''} />
              </div>
              <div className="mt-[-5px]">
                <MessageActions
                  messageId={message.id || 0}
                  feedback_given={message.feedback_given || false}
                />
              </div>
            </div>
          )
        })()}
      </div>
    </div>
  )
}

export default RenderMessage
