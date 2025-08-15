import {
  FiFolder,
  FiGitBranch,
  FiHome,
  FiMessageSquare,
  FiPenTool,
  FiSearch,
  FiTool,
  FiActivity,
  FiCreditCard
} from 'react-icons/fi'
import { IconType } from 'react-icons'
import { NextRouter } from 'next/router'

// Page Routes
export const HOME_PAGE_ROUTE = '/'
export const NEW_CHAT_PAGE_ROUTE = '/chat/new'
export const TRANSCRIPTION_PAGE_ROUTE = '/transcribe'
export const RECORDING_PAGE_ROUTE = '/recording'
export const CALL_DETAILS_PAGE_ROUTE = (id: string | number) => `/calls/${id}`
export const TRACK_PAGE_ROUTE = '/track'
export const CALENDAR_PAGE_ROUTE = '/calendar'
export const WORKFLOWS_PAGE_ROUTE = '/workflows'

// Tools
export const CRAFT_TOOL = 'craft'
export const NEW_CASES_PAGE_ROUTE = `/chat/new?tools=${CRAFT_TOOL}`
export const VAULT_PAGE_ROUTE = '/vault'
export const SCAN_PAGE_ROUTE = '/scan'
export const PHONE_NUMBERS_PAGE_ROUTE = '/phone-numbers'
export const PRICING_PAGE_ROUTE = '/pricing'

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
  },
  handleVaultClick: (router: NextRouter) => () => {
    router.push(VAULT_PAGE_ROUTE)
  },
  handleScanClick: (router: NextRouter) => () => {
    router.push(SCAN_PAGE_ROUTE)
  },
  handleTrackClick: (router: NextRouter) => () => {
    router.push(TRACK_PAGE_ROUTE)
  },
  handleCalendarClick: (router: NextRouter) => () => {
    router.push(CALENDAR_PAGE_ROUTE)
  },
  handlePricingClick: (router: NextRouter) => () => {
    router.push(PRICING_PAGE_ROUTE)
  },
  handleWorkflowsClick: (router: NextRouter) => () => {
    router.push(WORKFLOWS_PAGE_ROUTE)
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
    icon: FiGitBranch,
    label: 'Workflows',
    route: WORKFLOWS_PAGE_ROUTE,
    onClick: navigationFunctions.handleWorkflowsClick,
    description: 'Create and manage your workflows with AI-powered assistance.'
  },
  {
    icon: FiTool,
    label: 'Draft',
    route: NEW_CASES_PAGE_ROUTE,
    onClick: navigationFunctions.handleCraftClick,
    description: 'Draft clauses, contracts and cases instantly with AI-powered assistance.'
  },
  {
    icon: FiFolder,
    label: 'Vault',
    route: '/vault',
    onClick: navigationFunctions.handleVaultClick,
    description: 'Securely store and manage all your legal documents in one place.'
  },
  {
    icon: FiSearch,
    label: 'Scan',
    route: SCAN_PAGE_ROUTE,
    onClick: navigationFunctions.handleScanClick,
    description: 'Analyze multiple legal documents at once with AI-powered document scanning.'
  },
  {
    icon: FiActivity,
    label: 'Track',
    route: TRACK_PAGE_ROUTE,
    onClick: navigationFunctions.handleTrackClick,
    description: 'Track your legal cases, deadlines, and progress in one centralized dashboard.'
  },
  {
    icon: FiMessageSquare,
    label: 'Chat',
    route: NEW_CHAT_PAGE_ROUTE,
    onClick: navigationFunctions.handleChatClick,
    description: 'Chat with an AI assistant to help you with your tasks and questions.'
  },
  {
    icon: FiCreditCard,
    label: 'Pricing',
    route: PRICING_PAGE_ROUTE,
    onClick: navigationFunctions.handlePricingClick,
    description: 'Manage your subscription and billing preferences.'
  }
]

export const NAVIGATION_ITEMS_WITH_HOME: NavigationItem[] = [
  {
    icon: FiHome,
    label: 'Home',
    route: HOME_PAGE_ROUTE,
    onClick: navigationFunctions.handleHomeClick,
    description: 'Welcome to Lawify, your AI-powered legal research assistant.'
  },
  ...NAVIGATION_ITEMS_WiTHOUT_HOME
]
