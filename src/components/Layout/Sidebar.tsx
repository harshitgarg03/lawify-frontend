import IconButton from '@components/Button/IconButton'
import NewChatButton from '@components/Button/NewChatButton'
import { toggleSidebar } from '@redux/slices/configSlice'
import { FiSidebar } from 'react-icons/fi'
import { useDispatch } from 'react-redux'
import ConversationList from '@components/Conversations/ConversationList'

const Sidebar = () => {
  const dispatch = useDispatch()

  const handleSidebarClick = () => {
    dispatch(toggleSidebar())
  }

  return (
    <div className="flex flex-col h-screen max-h-screen overflow-y-auto px-4 py-2 bg-bg_color-sidebar">
      <div className="flex flex-row w-full">
        {/* Close Sidebar Button */}
        <IconButton icon={<FiSidebar />} onClick={handleSidebarClick} size={6} />

        {/* New Chat Button - on the right end */}
        <div className="ml-auto">
          <NewChatButton />
        </div>
      </div>

      <ConversationList />
    </div>
  )
}

export default Sidebar
