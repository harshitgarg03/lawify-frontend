import { FiHome, FiMessageSquare, FiPenTool, FiTool } from 'react-icons/fi'
import { IconType } from 'react-icons'
import { NextRouter } from 'next/router'

// Page Routes
export const HOME_PAGE_ROUTE = '/'
export const NEW_CHAT_PAGE_ROUTE = '/chat/new'
export const TRANSCRIPTION_PAGE_ROUTE = '/transcribe'

// Tools
export const CRAFT_TOOL = 'craft'
export const NEW_CASES_PAGE_ROUTE = `/chat/new?tools=${CRAFT_TOOL}`

// Navigation Functions
export const navigationFunctions = {
  handleHomeClick: (router: NextRouter) => () => {
    router.push(HOME_PAGE_ROUTE)
  },
  handleChatClick: (router: NextRouter) => () => {
    router.push(NEW_CHAT_PAGE_ROUTE)
  },
  handleTranscribeClick: (router: NextRouter) => () => {
    router.push(TRANSCRIPTION_PAGE_ROUTE)
  },
  handleCraftClick: (router: NextRouter) => () => {
    router.push(NEW_CASES_PAGE_ROUTE)
  }
}

// Navigation Item Type
export interface NavigationItem {
  icon: IconType
  label: string
  route: string
  onClick: (router: NextRouter) => () => void
}

// Navigation Items
export const NAVIGATION_ITEMS_WiTHOUT_HOME: NavigationItem[] = [
  {
    icon: FiMessageSquare,
    label: 'Chat',
    route: NEW_CHAT_PAGE_ROUTE,
    onClick: navigationFunctions.handleChatClick
  },
  {
    icon: FiPenTool,
    label: 'Transcribe',
    route: TRANSCRIPTION_PAGE_ROUTE,
    onClick: navigationFunctions.handleTranscribeClick
  },
  {
    icon: FiTool,
    label: 'Craft',
    route: NEW_CASES_PAGE_ROUTE,
    onClick: navigationFunctions.handleCraftClick
  }
]

export const NAVIGATION_ITEMS_WITH_HOME: NavigationItem[] = [
  {
    icon: FiHome,
    label: 'Home',
    route: HOME_PAGE_ROUTE,
    onClick: navigationFunctions.handleHomeClick
  },
  ...NAVIGATION_ITEMS_WiTHOUT_HOME
]
