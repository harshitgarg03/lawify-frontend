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
    }
  }
})

export const { 
  toggleSidebar, 
  setSidebarMode, 
  setActiveSectionSidebar 
} = configSlice.actions

export default configSlice.reducer
