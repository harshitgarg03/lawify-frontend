import { createSlice } from '@reduxjs/toolkit'
import type { SubscriptionTier } from '@models/subscription'

interface UserState {
  clerkUserId: string
  name: string
  email: string
  accessToken: string
  subscriptionTier: SubscriptionTier | null
  subscriptionStatus: string | null
  subscriptionId: string | null
}

const initialState: UserState = {
  clerkUserId: '',
  name: '',
  email: '',
  accessToken: '',
  subscriptionTier: null,
  subscriptionStatus: null,
  subscriptionId: null
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.name = action.payload.name
      state.email = action.payload.email
      state.clerkUserId = action.payload.clerk_user_id
    },
    setAccessToken: (state, action) => {
      state.accessToken = action.payload
    },
    setSubscriptionData: (state, action) => {
      state.subscriptionTier = action.payload.tier
      state.subscriptionStatus = action.payload.status
      state.subscriptionId = action.payload.id
    },
    clearSubscriptionData: (state) => {
      state.subscriptionTier = null
      state.subscriptionStatus = null
      state.subscriptionId = null
    },
    clearUser: (state) => {
      Object.assign(state, initialState)
    }
  }
})

export const { setUser, setAccessToken, setSubscriptionData, clearSubscriptionData, clearUser } =
  userSlice.actions

export default userSlice.reducer
