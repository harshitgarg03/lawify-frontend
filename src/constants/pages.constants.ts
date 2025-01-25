import { FiHome, FiMessageSquare, FiPenTool, FiTool } from 'react-icons/fi'
import { IconType } from 'react-icons'
import { NextRouter } from 'next/router'

// Page Routes
export const HOME_PAGE_ROUTE = '/'
export const NEW_CHAT_PAGE_ROUTE = '/chat/new'
export const TRANSCRIPTION_PAGE_ROUTE = '/transcribe'
export const RECORDING_PAGE_ROUTE = '/recording'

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
  description: string
}

// Navigation Items
export const NAVIGATION_ITEMS_WiTHOUT_HOME: NavigationItem[] = [
  {
    icon: FiPenTool,
    label: 'Transcribe',
    route: TRANSCRIPTION_PAGE_ROUTE,
    onClick: navigationFunctions.handleTranscribeClick,
    description: 'Record calls with your clients and automatically track action items.'
  },
  {
    icon: FiTool,
    label: 'Craft',
    route: NEW_CASES_PAGE_ROUTE,
    onClick: navigationFunctions.handleCraftClick,
    description: 'Craft clauses, contracts and cases instantly with AI-powered assistance.'
  },
  {
    icon: FiMessageSquare,
    label: 'Chat',
    route: NEW_CHAT_PAGE_ROUTE,
    onClick: navigationFunctions.handleChatClick,
    description: 'Chat with an AI assistant to help you with your tasks and questions.'
  }
]

export const NAVIGATION_ITEMS_WITH_HOME: NavigationItem[] = [
  {
    icon: FiHome,
    label: 'Home',
    route: HOME_PAGE_ROUTE,
    onClick: navigationFunctions.handleHomeClick,
    description: 'Welcome to Lexi, your AI-powered legal research assistant.'
  },
  ...NAVIGATION_ITEMS_WiTHOUT_HOME
]
