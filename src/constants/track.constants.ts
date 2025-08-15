import { IconType } from 'react-icons'
import { FiHome, FiBriefcase, FiSearch, FiList, FiCalendar } from 'react-icons/fi'
import { NextRouter } from 'next/router'

// Track Page Routes
export const TRACK_DASHBOARD_ROUTE = '/track'
export const TRACK_MY_CASES_ROUTE = '/track/cases/my-cases'
export const TRACK_SEARCH_CASES_ROUTE = '/track/cases/search'
export const TRACK_SCHEDULE_ROUTE = '/track/cases/schedule'
export const TRACK_CAUSELIST_ROUTE = '/track/causelist'
export const CALENDAR_PAGE_ROUTE = '/calendar'

// Track Navigation Functions
export const trackNavigationFunctions = {
  handleDashboardClick: (router: NextRouter) => () => {
    router.push(TRACK_DASHBOARD_ROUTE)
  },
  handleMyCasesClick: (router: NextRouter) => () => {
    router.push(TRACK_MY_CASES_ROUTE)
  },
  handleSearchCasesClick: (router: NextRouter) => () => {
    router.push(TRACK_SEARCH_CASES_ROUTE)
  },
  handleScheduleClick: (router: NextRouter) => () => {
    router.push(TRACK_SCHEDULE_ROUTE)
  },
  handleCalendarClick: (router: NextRouter) => () => {
    router.push(CALENDAR_PAGE_ROUTE)
  },
  handleCauselistClick: (router: NextRouter) => () => {
    router.push(TRACK_CAUSELIST_ROUTE)
  }
}

// Track Navigation Item Type
export interface TrackNavigationItem {
  icon: IconType
  label: string
  route: string
  onClick: (router: NextRouter) => () => void
  subItems?: TrackNavigationItem[]
}

// Track Navigation Items
export const TRACK_NAVIGATION_ITEMS: TrackNavigationItem[] = [
  {
    icon: FiHome,
    label: 'Dashboard',
    route: TRACK_DASHBOARD_ROUTE,
    onClick: trackNavigationFunctions.handleDashboardClick
  },
  {
    icon: FiBriefcase,
    label: 'Cases',
    route: TRACK_MY_CASES_ROUTE,
    onClick: trackNavigationFunctions.handleMyCasesClick,
    subItems: [
      {
        icon: FiBriefcase,
        label: 'My Cases',
        route: TRACK_MY_CASES_ROUTE,
        onClick: trackNavigationFunctions.handleMyCasesClick
      },
      {
        icon: FiSearch,
        label: 'Search Cases',
        route: TRACK_SEARCH_CASES_ROUTE,
        onClick: trackNavigationFunctions.handleSearchCasesClick
      },
      {
        icon: FiCalendar,
        label: 'Calendar',
        route: CALENDAR_PAGE_ROUTE,
        onClick: trackNavigationFunctions.handleCalendarClick
      }
    ]
  },
  {
    icon: FiList,
    label: 'Causelist',
    route: TRACK_CAUSELIST_ROUTE,
    onClick: trackNavigationFunctions.handleCauselistClick
  }
]
