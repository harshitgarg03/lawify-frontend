import IconButton from '@components/Button/IconButton'
import NewChatButton from '@components/Button/NewChatButton'
import { toggleSidebar } from '@redux/slices/configSlice'
import { FiSidebar } from 'react-icons/fi'
import { useDispatch } from 'react-redux'
import ConversationList from '@components/Conversations/ConversationList'
import ScanSheetList from '@components/Analysis/ScanSheetList'
import { NAVIGATION_ITEMS_WITH_HOME } from '@constants/pages.constants'
import { useRouter } from 'next/router'

const Sidebar = () => {
  const dispatch = useDispatch()
  const router = useRouter()

  const handleSidebarClick = () => {
    dispatch(toggleSidebar())
  }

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
        {NAVIGATION_ITEMS_WITH_HOME.map((item) => (
          <div
            key={item.label}
            className="flex flex-row w-full items-center gap-3 hover:cursor-pointer hover:bg-bg_color-hover rounded-md "
            onClick={item.onClick(router)}
          >
            <IconButton icon={<item.icon />} onClick={item.onClick(router)} size={6} />
            <div className="text-sm">{item.label}</div>
          </div>
        ))}
      </div>

      <div className="border-t border-border_color-primary border-2 my-2" />

      <ScanSheetList />
      <div className="border-t border-border_color-primary border-2 mt-8 mb-4" />
      <ConversationList />
    </div>
  )
}

export default Sidebar
