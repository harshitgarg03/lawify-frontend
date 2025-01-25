import IconButton from '@components/Button/IconButton'
import NewChatButton from '@components/Button/NewChatButton'
import { toggleSidebar } from '@redux/slices/configSlice'
import { FiHome, FiMessageSquare, FiPenTool, FiSidebar, FiTool } from 'react-icons/fi'
import { useDispatch } from 'react-redux'
import ConversationList from '@components/Conversations/ConversationList'
import { HOME_PAGE_ROUTE, NEW_CASES_PAGE_ROUTE, NOTES_PAGE_ROUTE } from '@constants/pages.constants'
import { useRouter } from 'next/router'
import { NEW_CHAT_PAGE_ROUTE } from '@constants/routes.constants'

const Sidebar = () => {
  const dispatch = useDispatch()
  const router = useRouter()

  const handleSidebarClick = () => {
    dispatch(toggleSidebar())
  }

  const handleHomeClick = () => {
    router.push(HOME_PAGE_ROUTE)
  }

  const handleNotesClick = () => {
    router.push(NOTES_PAGE_ROUTE)
  }

  const handleCraftClick = () => {
    router.push(NEW_CASES_PAGE_ROUTE)
  }

  const handleChatClick = () => {
    router.push(NEW_CHAT_PAGE_ROUTE)
  }

  const SIDEBAR_ITEMS = [
    {
      icon: <FiHome />,
      label: 'Home',
      onClick: handleHomeClick
    },
    {
      icon: <FiMessageSquare />,
      label: 'Chat',
      onClick: handleChatClick
    },
    {
      icon: <FiPenTool />,
      label: 'Transcribe',
      onClick: handleNotesClick
    },
    {
      icon: <FiTool />,
      label: 'Craft',
      onClick: handleCraftClick
    }
  ]

  return (
    <div className="flex flex-col h-screen max-h-screen overflow-y-auto px-4 py-2 bg-bg_color-sidebar scrollbar-hide">
      <div className="flex flex-row w-full">
        {/* Close Sidebar Button */}
        <IconButton icon={<FiSidebar />} onClick={handleSidebarClick} size={6} />

        {/* New Chat Button - on the right end */}
        <div className="ml-auto">
          <NewChatButton />
        </div>
      </div>

      <div className="flex flex-col w-full my-6 gap-1">
        {SIDEBAR_ITEMS.map((item) => (
          <div
            key={item.label}
            className="flex flex-row w-full items-center gap-3 hover:cursor-pointer hover:bg-bg_color-hover rounded-md "
            onClick={item.onClick}
          >
            <IconButton icon={item.icon} onClick={item.onClick} size={6} />
            <div className="text-sm">{item.label}</div>
          </div>
        ))}
      </div>

      <div className="border-t border-border_color-primary border-2 my-2" />

      <ConversationList />
    </div>
  )
}

export default Sidebar
