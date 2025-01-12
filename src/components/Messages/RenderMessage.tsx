import ChatGPTPng from '@img/logos/chatgpt.png'
import MarkdownRenderer from '@components/Text/MarkdownRenderer'
import { SimpleMessage } from '@models/messages'

interface RenderMessageProps {
  message: SimpleMessage
  isUser: boolean
}

const RenderMessage = ({ message, isUser }: RenderMessageProps) => {
  const justify = isUser ? 'justify-end' : 'justify-start'
  const messageBoxStyling = isUser
    ? 'bg-bg_color-messagebox max-w-[70%] mr-2 ml-auto px-6 py-4 rounded-3xl'
    : 'ml-2'

  return (
    <div className={`fade-up mb-12 flex ${justify}`}>
      {!isUser && (
        <img
          src={ChatGPTPng.src}
          className="h-8 w-8 p-1 rounded-full border border-border_color-primary"
          alt="avatar"
        />
      )}

      <div className="flex flex-col">
        {/* the message box */}
        <div className={`${messageBoxStyling}`}>
          {!isUser && <MarkdownRenderer markdownContent={message?.content as string} />}
          {isUser && <>{(message?.content as string).trim()}</>}
        </div>

        {/* the case content */}
        {!isUser && message?.doc_content && message?.doc_content.length > 0 && (
          <div className="flex flex-col">
            <div className="my-7">Here is the Case Content:</div>
            <MarkdownRenderer markdownContent={message?.doc_content as string} />
          </div>
        )}
      </div>
    </div>
  )
}

export default RenderMessage
