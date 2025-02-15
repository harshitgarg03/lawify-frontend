import {
  combineReducers,
  configureStore,
  PreloadedStateShapeFromReducersMapObject
} from '@reduxjs/toolkit'
import configSlice from './slices/configSlice'
import userSlice from './slices/userSlice'
import scanSlice from './slices/scanSlice'

export const combinedReducer = combineReducers({
  config: configSlice,
  user: userSlice,
  scan: scanSlice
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
