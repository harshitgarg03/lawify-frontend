import React from 'react'
import { createUserMessage } from '@helpers/chat'

interface ChatBubbleProps {
  message: string
  className?: string
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message, className = '' }) => {
  const {
    message: parsedMessage,
    initials,
    avatarClasses,
    bubbleClasses
  } = createUserMessage(message)

  return (
    <div className={`flex items-start gap-3 mb-4 ${className}`}>
      {/* User Avatar */}
      <div
        className={`
        flex-shrink-0 w-8 h-8 rounded-full 
        flex items-center justify-center 
        text-xs font-semibold
        shadow-md border-2 border-white
        ${avatarClasses}
      `}
      >
        {initials}
      </div>

      {/* Message Bubble */}
      <div className="relative max-w-[70%]">
        <div
          className={`px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm ${bubbleClasses} text-gray-800`}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
            {parsedMessage.trimEnd().replace(/\\$/, '')}
          </p>
        </div>
        {/* Chat bubble tail */}
        <div
          className={`absolute -top-0.5 left-0 w-3 h-3 rounded-br-full transform rotate-45 translate-x-0.5 ${bubbleClasses}`}
        ></div>
      </div>
    </div>
  )
}

export default ChatBubble
