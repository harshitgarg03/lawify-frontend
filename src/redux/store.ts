import {
  combineReducers,
  configureStore,
  PreloadedStateShapeFromReducersMapObject
} from '@reduxjs/toolkit'
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux'
import configSlice from './slices/configSlice'
import userSlice from './slices/userSlice'
import scanSlice from './slices/scanSlice'
import subscriptionSlice from './slices/subscriptionSlice'
import modalSlice from './slices/modalSlice'
import conversationSlice from './slices/conversationSlice'
import filesSlice from './slices/filesSlice'

export const combinedReducer = combineReducers({
  config: configSlice,
  user: userSlice,
  scan: scanSlice,
  subscription: subscriptionSlice,
  modal: modalSlice,
  conversation: conversationSlice,
  files: filesSlice
})

async function setupStore(preloadedState?: PreloadedStateShapeFromReducersMapObject<RootState>) {
  return configureStore({
    reducer: combinedReducer,
    preloadedState
  })
}

export type AppStore = ReturnType<typeof setupStore>
export type RootState = ReturnType<typeof combinedReducer>

export const store = configureStore({
  reducer: combinedReducer
})

export type ReduxState = ReturnType<typeof store.getState>

// Typed hooks for better TypeScript support
export const useAppDispatch = () => useDispatch<typeof store.dispatch>()
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector
