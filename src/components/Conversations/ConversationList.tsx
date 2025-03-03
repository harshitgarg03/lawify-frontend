import { useConversations } from '@api/conversations'
import EmptyLoader from '@components/Loader/EmptyLoader'
import ConversationItem from './ConversationItem'
import { capitalizeWords } from '@helpers/text'
import { RootState } from '@redux/store'
import { useSelector } from 'react-redux'
import { FiMessageSquare } from 'react-icons/fi'

const ConversationList = () => {
  const { id, accessToken } = useSelector((state: RootState) => state.user)
  const { data: conversations, isLoading } = useConversations(id, accessToken || undefined)

  const empty =
    !conversations ||
    Object.values(conversations).every((group) => group.conversations.length === 0)

  return (
    <div className="flex flex-col flex-grow ">
      {/* Show empty loader if no conversations are found */}
      {(isLoading || empty) && (
        <div className="flex flex-col h-full items-center justify-center">
          <EmptyLoader size={50} text="No conversations yet" />
        </div>
      )}

      {/* Show conversations if they are found */}
      {!empty && (
        <div className="flex flex-col">
          {/* Title */}
          <div className="flex flex-row items-center gap-2 px-2 mt-4">
            <FiMessageSquare className="w-5 h-5" />
            <span className="text-sm font-medium">Chat Sessions</span>
          </div>

          {/* Conversations */}
          {Object.values(conversations).map((group) => (
            <div key={group.name} className="flex flex-col mt-4 ">
              <div className="text-sm font-semibold px-2 py-2 mt-2">
                {capitalizeWords(group.name)}
              </div>
              {group.conversations.map((conversation) => (
                <ConversationItem key={conversation.id} conversation={conversation} />
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ConversationList
