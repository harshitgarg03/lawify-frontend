import { useRef, useEffect } from 'react'
import { useMessages } from 'hooks/useMessages'
import ChatGPTPng from '@img/logos/chatgpt.png'
import Typewriter from '@components/Text/TypeWriterEffect'
import { LOADING_TEXT_LIST } from '@constants/chat.constants'
import RenderMessage from './RenderMessage'

const MessagesList = () => {
  const { messages, isLoadingAnswer } = useMessages()

  // 1. Create a ref for the scrollable container
  const containerRef = useRef<HTMLDivElement>(null)

  // 2. Whenever messages or isLoadingAnswer changes, scroll to the bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [messages, isLoadingAnswer])

  return (
    // 3. Make sure the container can scroll if it overflows
    <div
      ref={containerRef}
      className="mx-auto max-w-3xl pt-8 overflow-y-auto scrollbar-hide"
      style={{ maxHeight: 'calc(100vh - 200px)' }}
    >
      {messages?.map((message, i) => {
        if (message.role === 'system') return null

        const isUser = message.role === 'user'
        return <RenderMessage message={message} isUser={isUser} key={i} />
      })}

      {isLoadingAnswer && (
        <div className="flex flex-row items-center mb-12">
          <img
            src={ChatGPTPng.src}
            className="h-8 w-8 p-1 rounded-full border border-border_color-primary"
            alt="avatar"
          />
          <Typewriter
            text={LOADING_TEXT_LIST}
            classNameOverride="ml-2 bg-bg_color-page"
            styleOverride={{
              maxWidth: 'calc(100% - 45px)'
            }}
          />
        </div>
      )}
    </div>
  )
}

export default MessagesList
