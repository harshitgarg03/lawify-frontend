import { createSlice } from '@reduxjs/toolkit'

interface ConfigState {
  isSidebarOpen: boolean
  sidebarMode: 'full' | 'collapsed' | 'section'
  activeSectionSidebar: string | null
}

const initialState: ConfigState = {
  isSidebarOpen: false,
  sidebarMode: 'full',
  activeSectionSidebar: null
}

const configSlice = createSlice({
  name: 'config',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen
    },
    setSidebarMode: (state, action) => {
      state.sidebarMode = action.payload
    },
    setActiveSectionSidebar: (state, action) => {
      state.activeSectionSidebar = action.payload
      // When section is active, collapse main sidebar to icons
      state.sidebarMode = action.payload ? 'section' : 'full'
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

export const { toggleSidebar, setSidebarMode, setActiveSectionSidebar, toggleBothSidebars } =
  configSlice.actions

export default configSlice.reducer
