import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  isSidebarOpen: false
}

const configSlice = createSlice({
  name: 'config',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen
    }
  }
})

export const { toggleSidebar } = configSlice.actions

export default configSlice.reducer
