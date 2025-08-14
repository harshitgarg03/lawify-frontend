import { createSlice } from '@reduxjs/toolkit'
import { loadSidebarState, saveSidebarState } from '@helpers/sidebarPersistence'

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
    // Hydrate sidebar state from localStorage after component mounts
    hydrateSidebarState: (state) => {
      const persistedState = loadSidebarState()
      if (persistedState) {
        state.activeSectionSidebar = persistedState.activeSectionSidebar
        state.isSectionSidebarCollapsed = persistedState.isSectionSidebarCollapsed
        // If we have an active section sidebar, set sidebarMode to 'section'
        if (persistedState.activeSectionSidebar) {
          state.sidebarMode = 'section'
        }
      }
    },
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
      if (action.payload) {
        // Always use section mode when a section is active
        // This automatically collapses main sidebar to icons
        state.sidebarMode = 'section'
        state.isSidebarOpen = true
        state.isSectionSidebarCollapsed = false
      } else {
        // When closing section, revert to collapsed mode
        state.sidebarMode = 'collapsed'
        state.isSectionSidebarCollapsed = false
      }

      // Persist sidebar state to localStorage
      saveSidebarState({
        activeSectionSidebar: state.activeSectionSidebar,
        isSectionSidebarCollapsed: state.isSectionSidebarCollapsed
      })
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

      // Persist sidebar state to localStorage
      saveSidebarState({
        activeSectionSidebar: state.activeSectionSidebar,
        isSectionSidebarCollapsed: state.isSectionSidebarCollapsed
      })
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

      // Persist sidebar state to localStorage
      saveSidebarState({
        activeSectionSidebar: state.activeSectionSidebar,
        isSectionSidebarCollapsed: state.isSectionSidebarCollapsed
      })
    }
  }
})

export const {
  hydrateSidebarState,
  toggleSidebar,
  setSidebarMode,
  setActiveSectionSidebar,
  toggleBothSidebars,
  toggleMainSidebarMode,
  toggleSectionSidebarCollapse
} = configSlice.actions

export default configSlice.reducer
