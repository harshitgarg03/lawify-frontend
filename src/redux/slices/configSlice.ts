import { createSlice } from '@reduxjs/toolkit'

interface ConfigState {
  isSidebarOpen: boolean
  sidebarMode: 'full' | 'collapsed' | 'section'
  activeSectionSidebar: string | null
  isSectionSidebarCollapsed: boolean
}

const initialState: ConfigState = {
  isSidebarOpen: true,
  sidebarMode: 'collapsed',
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
      // When section is active, ensure sidebar is open but don't change mode
      if (action.payload) {
        // Only change to section mode if main sidebar is currently collapsed
        if (state.sidebarMode === 'collapsed') {
          state.sidebarMode = 'section'
        }
        // If main sidebar is full, keep it full (both sidebars open)
        state.isSidebarOpen = true
        state.isSectionSidebarCollapsed = false
      } else {
        // When closing section sidebar, revert to appropriate main sidebar mode
        if (state.sidebarMode === 'section') {
          state.sidebarMode = 'collapsed'
        }
        state.isSectionSidebarCollapsed = false
      }
    },
    toggleMainSidebarMode: (state) => {
      // Toggle between full and collapsed icons (never completely hide)
      if (state.sidebarMode === 'full') {
        state.sidebarMode = 'collapsed'
      } else if (state.sidebarMode === 'collapsed') {
        state.sidebarMode = 'full'
        // Don't close section sidebar when expanding main sidebar
      } else if (state.sidebarMode === 'section') {
        // If in section mode, expand main sidebar while keeping section open
        state.sidebarMode = 'full'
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
