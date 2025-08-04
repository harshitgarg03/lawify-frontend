import { createSlice } from '@reduxjs/toolkit'

interface ConfigState {
  isSidebarOpen: boolean
  sidebarMode: 'full' | 'collapsed' | 'section'
  activeSectionSidebar: string | null
  isSectionSidebarCollapsed: boolean
}

const initialState: ConfigState = {
  isSidebarOpen: false,
  sidebarMode: 'full',
  activeSectionSidebar: null,
  isSectionSidebarCollapsed: false
}

const configSlice = createSlice({
  name: 'config',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      if (state.activeSectionSidebar && state.sidebarMode === 'section') {
        // If in section mode, toggle between collapsed icons and full sidebar
        state.sidebarMode = state.sidebarMode === 'section' ? 'full' : 'section'
      } else {
        // Normal toggle behavior
        state.isSidebarOpen = !state.isSidebarOpen
      }
    },
    setSidebarMode: (state, action) => {
      state.sidebarMode = action.payload
    },
    setActiveSectionSidebar: (state, action) => {
      state.activeSectionSidebar = action.payload
      // When section is active, collapse main sidebar to icons and ensure it's open
      if (action.payload) {
        state.sidebarMode = 'section'
        state.isSidebarOpen = true
        state.isSectionSidebarCollapsed = false
      } else {
        state.sidebarMode = 'full'
        state.isSectionSidebarCollapsed = false
      }
    },
    toggleMainSidebarMode: (state) => {
      // Toggle between full and collapsed icons (never completely hide)
      if (state.sidebarMode === 'full') {
        state.sidebarMode = 'collapsed'
      } else {
        state.sidebarMode = 'full'
        state.activeSectionSidebar = null
        state.isSectionSidebarCollapsed = false
      }
      state.isSidebarOpen = true // Always keep sidebar visible
    },
    toggleSectionSidebarCollapse: (state) => {
      // Toggle section sidebar between full and collapsed to toggle bar
      state.isSectionSidebarCollapsed = !state.isSectionSidebarCollapsed
    },
    toggleBothSidebars: (state) => {
      if (state.isSidebarOpen && state.activeSectionSidebar) {
        // Both are open, close both
        state.isSidebarOpen = false
        state.activeSectionSidebar = null
        state.sidebarMode = 'full'
      } else {
        // At least one is closed, open both
        state.isSidebarOpen = true
        state.activeSectionSidebar = 'track'
        state.sidebarMode = 'section'
      }
    }
  }
})

export const {
  toggleSidebar,
  setSidebarMode,
  setActiveSectionSidebar,
  toggleBothSidebars,
  toggleMainSidebarMode,
  toggleSectionSidebarCollapse
} = configSlice.actions

export default configSlice.reducer
