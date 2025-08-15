import IconButton from '@components/Button/IconButton'
import NewChatButton from '@components/Button/NewChatButton'
import { setActiveSectionSidebar, toggleMainSidebarMode } from '@redux/slices/configSlice'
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
    // Toggle between full sidebar and collapsed icons (never completely hide)
    dispatch(toggleMainSidebarMode())
  }

  const handleNavigationClick = (item: any) => {
    // Navigate to the page
    item.onClick(router)()

    // Set active section sidebar and collapse main sidebar to icons
    // Don't show section sidebar for Home, Chat, Calendar, and Pricing
    const sectionName = item.label.toLowerCase()
    const sectionsWithoutSidebar = ['home', 'chat', 'calendar', 'pricing']

    if (sectionsWithoutSidebar.includes(sectionName)) {
      dispatch(setActiveSectionSidebar(null))
    } else {
      dispatch(setActiveSectionSidebar(sectionName))
    }
  }

  // Sidebar is collapsed when in section mode
  const isCollapsed = sidebarMode === 'collapsed' || sidebarMode === 'section'

  return (
    <div
      className={`flex flex-col h-screen transition-all duration-300 ${
        isCollapsed ? 'w-16' : 'w-64'
      } bg-bg_color-sidebar overflow-hidden relative border-r border-border_color-primary`}
    >
      {/* Header */}
      <div className="flex flex-row w-full p-2 flex-shrink-0">
        <IconButton icon={<FiSidebar />} onClick={handleSidebarClick} size={6} />
        {!isCollapsed && (
          <div className="ml-auto">
            <NewChatButton />
          </div>
        )}
      </div>

      {/* Navigation Items */}
      <div className="flex flex-col p-2 flex-shrink-0 space-y-1">
        {NAVIGATION_ITEMS_WITH_HOME.map((item) => (
          <div
            key={item.label}
            className={`flex items-center ${
              isCollapsed ? 'justify-center' : 'gap-3'
            } hover:bg-bg_color-hover rounded-md p-2 cursor-pointer ${
              activeSectionSidebar === item.label.toLowerCase() ? 'bg-bg_color-hover' : ''
            }`}
            onClick={() => handleNavigationClick(item)}
            title={isCollapsed ? item.label : ''}
          >
            <div className="p-2 hover:cursor-pointer rounded-md">
              <item.icon className="text-text_color-tertiary w-6 h-6" />
            </div>

            {!isCollapsed && <div className="text-sm">{item.label}</div>}
          </div>
        ))}
      </div>

      {/* Scrollable content area */}
      {!isCollapsed && (
        <div className="flex flex-col flex-1 min-h-0 overflow-y-auto px-1">
          <div className="border-t border-border_color-primary my-1 flex-shrink-0" />
          <div className="flex-shrink-0">
            <ScanSheetList />
          </div>
          <div className="border-t border-border_color-primary my-1 flex-shrink-0" />
          <div className="flex-1 min-h-0">
            <ConversationList />
          </div>
        </div>
      )}
    </div>
  )
}

export default Sidebar
