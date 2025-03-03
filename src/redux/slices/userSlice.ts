import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  name: '',
  email: '',
  uniqueToken: '',
  id: 0,
  accessToken: ''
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
    setAccessToken: (state, action) => {
      state.accessToken = action.payload
    },
    clearUser: (state) => {
      state.name = ''
      state.email = ''
      state.uniqueToken = ''
      state.id = 0
      state.accessToken = ''
    }
  }
})

export const { setUser, setAccessToken, clearUser } = userSlice.actions

export default userSlice.reducer
