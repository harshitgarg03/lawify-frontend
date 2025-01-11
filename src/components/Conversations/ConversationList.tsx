import { useConversations } from '@api/conversations'
import EmptyLoader from '@components/Loader/EmptyLoader'
import ConversationItem from './ConversationItem'
import { capitalizeWords } from '@helpers/text'
import { RootState } from '@redux/store'
import { useSelector } from 'react-redux'

const ConversationList = () => {
  const { id } = useSelector((state: RootState) => state.user)
  const { data: conversations, isLoading } = useConversations(id)

  const empty =
    !conversations ||
    Object.values(conversations).every((group) => group.conversations.length === 0)

  return (
    <div className="flex flex-col flex-grow mt-4">
      {/* Show empty loader if no conversations are found */}
      {(isLoading || empty) && (
        <div className="flex flex-col h-full items-center justify-center">
          <EmptyLoader size={50} text="No conversations yet" />
        </div>
      )}

      {/* Show conversations if they are found */}
      {!empty && (
        <div className="flex flex-col ">
          {Object.values(conversations).map((group) => (
            <div key={group.name} className="flex flex-col mt-4 ">
              <h2 className="text-sm font-medium px-2 py-2 mt-4">{capitalizeWords(group.name)}</h2>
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
