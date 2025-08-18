import { useUserCalls, UserCall } from '@api/scribe'
import EmptyLoader from '@components/Loader/EmptyLoader'
import ConversationItem from './ConversationItem'
import { RootState } from '@redux/store'
import { useSelector } from 'react-redux'
import { FiPhone } from 'react-icons/fi'

const ConversationList = () => {
  const { clerkUserId } = useSelector((state: RootState) => state.user)
  const { data: userCalls, isLoading } = useUserCalls(clerkUserId)

  const empty = !userCalls || userCalls.length === 0

  return (
    <div className="flex flex-col flex-grow ">
      {/* Show empty loader if no conversations are found */}
      {(isLoading || empty) && (
        <div className="flex flex-col h-full items-center justify-center">
          <EmptyLoader size={50} text="No meetings yet" />
        </div>
      )}

      {/* Show conversations if they are found */}
      {!empty && (
        <div className="flex flex-col">
          {/* Title */}
          <div className="flex flex-row items-center gap-2 px-3 mt-4">
            <FiPhone className="w-5 h-5" />
            <span className="text-sm font-medium">Meetings</span>
          </div>

          {/* User Calls */}
          <div className="flex flex-col mt-4 ">
            <div className="text-sm font-semibold px-3 py-2 mt-2">Recent Meetings</div>
            {userCalls.map((call: UserCall) => {
              // Transform UserCall to match Conversation interface
              const transformedCall = {
                id: call.meeting_id,
                sender_id: 0, // Not used for calls
                name: call.meeting_name,
                updated_at: '' // Not available in UserCall
              }
              return <ConversationItem key={call.meeting_id} conversation={transformedCall} />
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default ConversationList
