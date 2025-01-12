import { removeQuotes } from '@helpers/text'
import { useMessages } from '@hooks/useMessages'
import { Conversation } from '@models/conversations'
import { useRouter } from 'next/router'

interface ConversationItemProps {
  conversation: Conversation
}

const ConversationItem: React.FC<ConversationItemProps> = ({ conversation }) => {
  const router = useRouter()
  const { conversationId } = useMessages()

  const handleClick = () => {
    router.push(`/chat/${conversation.id}`)
  }

  return (
    <button
      className={`w-full text-left px-2 py-2 ${
        conversationId === parseInt(conversation?.id || 'random') ? 'bg-bg_color-hover' : ''
      } hover:bg-bg_color-hover hover:cursor-pointer rounded-md text-sm`}
      onClick={handleClick}
      aria-label={`Chat conversation: ${conversation.name}`}
    >
      <span className="block overflow-hidden whitespace-nowrap overflow-ellipsis max-w-[80%]">
        {removeQuotes(conversation.name)}
      </span>
    </button>
  )
}

export default ConversationItem
