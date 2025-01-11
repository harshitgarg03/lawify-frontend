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
    <div
      className={`px-2 py-2 ${
        conversationId === parseInt(conversation?.id || 'random') ? 'bg-bg_color-hover' : ''
      } hover:bg-bg_color-hover hover:cursor-pointer rounded-md text-sm text-text_color-secondary`}
      onClick={handleClick}
    >
      <span className="block overflow-hidden whitespace-nowrap overflow-ellipsis max-w-[80%]">
        {conversation.name}
      </span>
    </div>
  )
}

export default ConversationItem
