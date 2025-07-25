import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@redux/store'
import type {
  UserSubscription,
  PaymentIntent,
  CreateSubscriptionRequest,
  UpdateSubscriptionRequest,
  CancelSubscriptionRequest,
  CreatePaymentIntentRequest,
  SubscriptionUsage
} from '@models/subscription'

interface SubscriptionState {
  userSubscription: UserSubscription | null
  paymentIntent: PaymentIntent | null
  usage: SubscriptionUsage | null
  loading: boolean
  error: string | null
  isProcessingPayment: boolean
}

const initialState: SubscriptionState = {
  userSubscription: null,
  paymentIntent: null,
  usage: null,
  loading: false,
  error: null,
  isProcessingPayment: false
}

export const fetchUserSubscription = createAsyncThunk(
  'subscription/fetchUserSubscription',
  async (userId: number, { rejectWithValue }) => {
    try {
      // Mock API call - will be replaced with actual API
      const mockSubscription: UserSubscription = {
        id: 'sub_mock_123',
        userId,
        tier: 'plus',
        status: 'active',
        currentPeriodStart: new Date().toISOString(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        cancelAtPeriodEnd: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1000))
      return mockSubscription
    } catch (error) {
      return rejectWithValue('Failed to fetch subscription')
    }
  }
)

export const createPaymentIntent = createAsyncThunk(
  'subscription/createPaymentIntent',
  async (request: CreatePaymentIntentRequest, { rejectWithValue }) => {
    try {
      // Mock payment intent creation
      const tierPrices = { plus: 3500, pro: 7000, enterprise: 10000 }
      const mockPaymentIntent: PaymentIntent = {
        id: 'pi_mock_' + Date.now(),
        clientSecret: 'pi_mock_secret_' + Date.now(),
        amount: tierPrices[request.tier],
        currency: request.currency || 'usd',
        status: 'requires_payment_method'
      }

      await new Promise((resolve) => setTimeout(resolve, 500))
      return mockPaymentIntent
    } catch (error) {
      return rejectWithValue('Failed to create payment intent')
    }
  }
)

export const createSubscription = createAsyncThunk(
  'subscription/createSubscription',
  async (request: CreateSubscriptionRequest, { rejectWithValue }) => {
    try {
      const mockSubscription: UserSubscription = {
        id: 'sub_new_' + Date.now(),
        userId: request.userId,
        tier: request.tier,
        status: 'active',
        currentPeriodStart: new Date().toISOString(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        cancelAtPeriodEnd: false,
        stripeSubscriptionId: 'sub_stripe_' + Date.now(),
        stripeCustomerId: 'cus_stripe_' + Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      await new Promise((resolve) => setTimeout(resolve, 2000))
      return mockSubscription
    } catch (error) {
      return rejectWithValue('Failed to create subscription')
    }
  }
)

export const updateSubscription = createAsyncThunk(
  'subscription/updateSubscription',
  async (request: UpdateSubscriptionRequest, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState
      const currentSub = state.subscription.userSubscription

      if (!currentSub) {
        return rejectWithValue('No active subscription found')
      }

      const updatedSubscription: UserSubscription = {
        ...currentSub,
        tier: request.tier,
        updatedAt: new Date().toISOString()
      }

      await new Promise((resolve) => setTimeout(resolve, 1500))
      return updatedSubscription
    } catch (error) {
      return rejectWithValue('Failed to update subscription')
    }
  }
)

export const cancelSubscription = createAsyncThunk(
  'subscription/cancelSubscription',
  async (request: CancelSubscriptionRequest, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState
      const currentSub = state.subscription.userSubscription

      if (!currentSub) {
        return rejectWithValue('No active subscription found')
      }

      const canceledSubscription: UserSubscription = {
        ...currentSub,
        status: request.cancelAtPeriodEnd ? 'active' : 'canceled',
        cancelAtPeriodEnd: request.cancelAtPeriodEnd,
        updatedAt: new Date().toISOString()
      }

      await new Promise((resolve) => setTimeout(resolve, 1000))
      return canceledSubscription
    } catch (error) {
      return rejectWithValue('Failed to cancel subscription')
    }
  }
)

const subscriptionSlice = createSlice({
  name: 'subscription',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearPaymentIntent: (state) => {
      state.paymentIntent = null
    },
    setProcessingPayment: (state, action: PayloadAction<boolean>) => {
      state.isProcessingPayment = action.payload
    },
    resetSubscriptionState: (state) => {
      Object.assign(state, initialState)
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserSubscription.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchUserSubscription.fulfilled, (state, action) => {
        state.loading = false
        state.userSubscription = action.payload
      })
      .addCase(fetchUserSubscription.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })

      .addCase(createPaymentIntent.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createPaymentIntent.fulfilled, (state, action) => {
        state.loading = false
        state.paymentIntent = action.payload
      })
      .addCase(createPaymentIntent.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })

      .addCase(createSubscription.pending, (state) => {
        state.isProcessingPayment = true
        state.error = null
      })
      .addCase(createSubscription.fulfilled, (state, action) => {
        state.isProcessingPayment = false
        state.userSubscription = action.payload
        state.paymentIntent = null
      })
      .addCase(createSubscription.rejected, (state, action) => {
        state.isProcessingPayment = false
        state.error = action.payload as string
      })

      .addCase(updateSubscription.fulfilled, (state, action) => {
        state.userSubscription = action.payload
      })
      .addCase(updateSubscription.rejected, (state, action) => {
        state.error = action.payload as string
      })

      .addCase(cancelSubscription.fulfilled, (state, action) => {
        state.userSubscription = action.payload
      })
      .addCase(cancelSubscription.rejected, (state, action) => {
        state.error = action.payload as string
      })
  }
})

export const { clearError, clearPaymentIntent, setProcessingPayment, resetSubscriptionState } =
  subscriptionSlice.actions

export const selectUserSubscription = (state: RootState) => state.subscription.userSubscription
export const selectPaymentIntent = (state: RootState) => state.subscription.paymentIntent
export const selectSubscriptionLoading = (state: RootState) => state.subscription.loading
export const selectSubscriptionError = (state: RootState) => state.subscription.error
export const selectIsProcessingPayment = (state: RootState) =>
  state.subscription.isProcessingPayment

export default subscriptionSlice.reducer
