import IconButton from '@components/Button/IconButton'
import NewChatButton from '@components/Button/NewChatButton'
import { toggleSidebar, setActiveSectionSidebar, setSidebarMode } from '@redux/slices/configSlice'
import { FiSidebar } from 'react-icons/fi'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '@redux/store'
import ConversationList from '@components/Conversations/ConversationList'
import ScanSheetList from '@components/Analysis/ScanSheetList'
import { NAVIGATION_ITEMS_WITH_HOME } from '@constants/pages.constants'
import { useRouter } from 'next/router'

const Sidebar = () => {
  const dispatch = useDispatch()
  const router = useRouter()
  const { sidebarMode, activeSectionSidebar } = useSelector((state: RootState) => state.config)

  const handleSidebarClick = () => {
    if (sidebarMode === 'section') {
      // If in section mode, go back to full sidebar
      dispatch(setActiveSectionSidebar(null))
    } else {
      // Toggle sidebar open/close
      dispatch(toggleSidebar())
    }
  }

  const handleNavigationClick = (item: any) => {
    if (item.label === 'Track') {
      // Show track section sidebar
      
      dispatch(setActiveSectionSidebar('track'))
    } else {
      // Normal navigation
      item.onClick(router)()
    }
  }

  const isCollapsed = sidebarMode === 'collapsed' || sidebarMode === 'section'

  return (
    <div
      className={`flex flex-col h-screen transition-all duration-300 ${
        isCollapsed ? 'w-16' : 'w-64'
      } bg-bg_color-sidebar`}
    >
      {/* Header */}
      <div className="flex flex-row w-full p-2">
        <IconButton icon={<FiSidebar />} onClick={handleSidebarClick} size={6} />
        {!isCollapsed && (
          <div className="ml-auto">
            <NewChatButton />
          </div>
        )}
      </div>

      {/* Navigation Items */}
      <div className="flex flex-col gap-1 p-2">
        {NAVIGATION_ITEMS_WITH_HOME.map((item) => (
          <div
            key={item.label}
            className={`flex items-center gap-3 hover:bg-bg_color-hover rounded-md p-2 cursor-pointer ${
              activeSectionSidebar === item.label.toLowerCase() ? 'bg-bg_color-hover' : ''
            }`}
            onClick={() => handleNavigationClick(item)}
            title={isCollapsed ? item.label : ''}
          >
            <IconButton icon={<item.icon />} size={6} />
            {!isCollapsed && <div className="text-sm">{item.label}</div>}
          </div>
        ))}
      </div>

      {!isCollapsed && (
        <>
          <div className="border-t border-border_color-primary my-2" />
          <ScanSheetList />
          <div className="border-t border-border_color-primary my-2" />
          <ConversationList />
        </>
      )}
    </div>
  )
}

export default Sidebar
