import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  name: '',
  email: '',
  uniqueToken: '',
  id: 0
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.name = action.payload.name
      state.email = action.payload.email
      state.uniqueToken = action.payload.unique_token
      state.id = action.payload.id
    },
    clearUser: (state) => {
      state.name = ''
      state.email = ''
      state.uniqueToken = ''
      state.id = 0
    }
  }
})

export const { setUser, clearUser } = userSlice.actions

export default userSlice.reducer
