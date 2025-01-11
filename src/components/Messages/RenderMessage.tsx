import { ChatCompletionMessageParam } from 'openai/resources'
import ChatGPTPng from '@img/logos/chatgpt.png'
import MarkdownRenderer from '@components/Text/MarkdownRenderer'

const RenderMessage = ({
  message,
  isUser
}: {
  message: ChatCompletionMessageParam
  isUser: boolean
}) => {
  const justify = isUser ? 'justify-end' : 'justify-start'
  const messageBoxStyling = isUser
    ? 'bg-bg_color-messagebox mr-2 ml-auto px-6 py-3 rounded-full'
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

      {/* the message box */}
      <div
        className={` group relative rounded-full flex flex-row items-center ${messageBoxStyling}`}
      >
        {!isUser && <MarkdownRenderer markdownContent={message?.content as string} />}
        {isUser && <>{(message?.content as string).trim()}</>}
      </div>
    </div>
  )
}

export default RenderMessage
