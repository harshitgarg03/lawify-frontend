# Redux State Management Standards

## Overview
Centralized state management using Redux Toolkit for global application state. Each slice should be focused (max 100 lines), follow established patterns, and integrate seamlessly with React components.

## Store Configuration

### Store Setup Pattern
```typescript
// redux/store.ts - Centralized store configuration
import { configureStore } from '@reduxjs/toolkit'
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux'

import configSlice from './slices/configSlice'
import scanSlice from './slices/scanSlice'
import userSlice from './slices/userSlice'

export const store = configureStore({
  reducer: {
    config: configSlice,
    scan: scanSlice,
    user: userSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
})

// Typed hooks for better TypeScript support
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export const useAppDispatch = () => useDispatch<AppDispatch>()
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector
```

## Slice Creation Patterns

### Slice Structure Template
```typescript
// redux/slices/featureSlice.ts - Feature-specific state slice
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'

// State interface (keep focused and typed)
interface FeatureState {
  data: FeatureData[]
  selectedItem: FeatureData | null
  loading: boolean
  error: string | null
  filters: FilterState
}

// Initial state
const initialState: FeatureState = {
  data: [],
  selectedItem: null,
  loading: false,
  error: null,
  filters: {
    search: '',
    category: 'all',
    sortBy: 'name'
  }
}

// Async thunks for API calls (max 15 lines each)
export const fetchFeatureData = createAsyncThunk(
  'feature/fetchData',
  async (params: FetchParams, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/feature/data', { params })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch data')
    }
  }
)

export const createFeatureItem = createAsyncThunk(
  'feature/createItem',
  async (itemData: CreateItemData, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/feature/items', itemData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create item')
    }
  }
)

// Slice definition (keep under 100 lines total)
const featureSlice = createSlice({
  name: 'feature',
  initialState,
  reducers: {
    // Synchronous actions (max 10 lines each)
    setSelectedItem: (state, action: PayloadAction<FeatureData | null>) => {
      state.selectedItem = action.payload
    },
    
    updateFilters: (state, action: PayloadAction<Partial<FilterState>>) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    
    clearError: (state) => {
      state.error = null
    },
    
    resetState: (state) => {
      Object.assign(state, initialState)
    }
  },
  extraReducers: (builder) => {
    // Handle async thunk states
    builder
      .addCase(fetchFeatureData.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchFeatureData.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload
      })
      .addCase(fetchFeatureData.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      .addCase(createFeatureItem.fulfilled, (state, action) => {
        state.data.push(action.payload)
        state.selectedItem = action.payload
      })
      .addCase(createFeatureItem.rejected, (state, action) => {
        state.error = action.payload as string
      })
  }
})

// Export actions and selectors
export const { setSelectedItem, updateFilters, clearError, resetState } = featureSlice.actions

// Memoized selectors for performance
export const selectFeatureData = (state: RootState) => state.feature.data
export const selectSelectedItem = (state: RootState) => state.feature.selectedItem
export const selectFeatureLoading = (state: RootState) => state.feature.loading
export const selectFeatureError = (state: RootState) => state.feature.error
export const selectFeatureFilters = (state: RootState) => state.feature.filters

// Complex selectors with filtering/sorting
export const selectFilteredData = createSelector(
  [selectFeatureData, selectFeatureFilters],
  (data, filters) => {
    return data
      .filter(item => 
        item.name.toLowerCase().includes(filters.search.toLowerCase()) &&
        (filters.category === 'all' || item.category === filters.category)
      )
      .sort((a, b) => {
        switch (filters.sortBy) {
          case 'name':
            return a.name.localeCompare(b.name)
          case 'date':
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          default:
            return 0
        }
      })
  }
)

export default featureSlice.reducer
```

## Component Integration Patterns

### Using Redux in Components
```typescript
// components/FeatureComponent.tsx - Redux integration
import React, { useEffect, useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '@/redux/store'
import {
  fetchFeatureData,
  selectFilteredData,
  selectFeatureLoading,
  selectFeatureError,
  updateFilters,
  setSelectedItem
} from '@/redux/slices/featureSlice'

export const FeatureComponent: React.FC = () => {
  const dispatch = useAppDispatch()
  
  // Select data from store
  const data = useAppSelector(selectFilteredData)
  const loading = useAppSelector(selectFeatureLoading)
  const error = useAppSelector(selectFeatureError)
  const filters = useAppSelector(selectFeatureFilters)
  
  // Load data on mount
  useEffect(() => {
    dispatch(fetchFeatureData({ page: 1, limit: 20 }))
  }, [dispatch])
  
  // Event handlers
  const handleFilterChange = useCallback((newFilters: Partial<FilterState>) => {
    dispatch(updateFilters(newFilters))
  }, [dispatch])
  
  const handleItemSelect = useCallback((item: FeatureData) => {
    dispatch(setSelectedItem(item))
  }, [dispatch])
  
  // Early returns for loading/error states
  if (loading) return <LoadingSpinner />
  if (error) return <ErrorMessage message={error} />
  
  return (
    <div className="feature-component">
      <FilterControls
        filters={filters}
        onFilterChange={handleFilterChange}
      />
      
      <DataList
        items={data}
        onItemSelect={handleItemSelect}
      />
    </div>
  )
}
```

### Custom Redux Hooks
```typescript
// hooks/redux/useFeature.ts - Custom hooks for Redux logic
export const useFeatureData = () => {
  const dispatch = useAppDispatch()
  const data = useAppSelector(selectFilteredData)
  const loading = useAppSelector(selectFeatureLoading)
  const error = useAppSelector(selectFeatureError)
  
  const refetch = useCallback(() => {
    dispatch(fetchFeatureData({ page: 1, limit: 20 }))
  }, [dispatch])
  
  const createItem = useCallback((itemData: CreateItemData) => {
    return dispatch(createFeatureItem(itemData))
  }, [dispatch])
  
  return {
    data,
    loading,
    error,
    refetch,
    createItem
  }
}

// Hook for managing feature filters
export const useFeatureFilters = () => {
  const dispatch = useAppDispatch()
  const filters = useAppSelector(selectFeatureFilters)
  
  const updateSearch = useCallback((search: string) => {
    dispatch(updateFilters({ search }))
  }, [dispatch])
  
  const updateCategory = useCallback((category: string) => {
    dispatch(updateFilters({ category }))
  }, [dispatch])
  
  const resetFilters = useCallback(() => {
    dispatch(updateFilters({
      search: '',
      category: 'all',
      sortBy: 'name'
    }))
  }, [dispatch])
  
  return {
    filters,
    updateSearch,
    updateCategory,
    resetFilters
  }
}
```

## Async Thunk Patterns

### Complex Async Operations
```typescript
// Handle multi-step async operations
export const processFeatureWorkflow = createAsyncThunk(
  'feature/processWorkflow',
  async (workflowData: WorkflowData, { dispatch, getState, rejectWithValue }) => {
    try {
      // Step 1: Validate data
      const validationResult = await apiClient.post('/validate', workflowData)
      if (!validationResult.data.valid) {
        return rejectWithValue('Invalid workflow data')
      }
      
      // Step 2: Process workflow
      const processResult = await apiClient.post('/process', workflowData)
      
      // Step 3: Update related state if needed
      if (processResult.data.updatedItems) {
        dispatch(fetchFeatureData({ refresh: true }))
      }
      
      return processResult.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Workflow failed')
    }
  }
)

// Handle conditional async operations
export const conditionalFetch = createAsyncThunk(
  'feature/conditionalFetch',
  async (params: FetchParams, { getState, rejectWithValue }) => {
    const state = getState() as RootState
    const lastFetch = state.feature.lastFetchTime
    const now = Date.now()
    
    // Only fetch if data is stale (older than 5 minutes)
    if (lastFetch && (now - lastFetch) < 5 * 60 * 1000) {
      return state.feature.data // Return cached data
    }
    
    try {
      const response = await apiClient.get('/feature/data', { params })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Fetch failed')
    }
  }
)
```

### Error Handling in Thunks
```typescript
// Standardized error handling
export const robustApiCall = createAsyncThunk(
  'feature/robustCall',
  async (params: ApiParams, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/api/endpoint', params)
      return response.data
    } catch (error) {
      // Handle different error types
      if (axios.isAxiosError(error)) {
        const status = error.response?.status
        const message = error.response?.data?.message || error.message
        
        switch (status) {
          case 400:
            return rejectWithValue(`Invalid request: ${message}`)
          case 401:
            return rejectWithValue('Authentication required')
          case 403:
            return rejectWithValue('Access denied')
          case 404:
            return rejectWithValue('Resource not found')
          case 500:
            return rejectWithValue('Server error. Please try again later.')
          default:
            return rejectWithValue(message)
        }
      }
      
      return rejectWithValue('An unexpected error occurred')
    }
  }
)
```

## State Normalization Patterns

### Normalized State Structure
```typescript
// For managing relational data efficiently
interface NormalizedState<T> {
  byId: Record<string, T>
  allIds: string[]
  loading: boolean
  error: string | null
}

// Adapter for normalized state management
import { createEntityAdapter } from '@reduxjs/toolkit'

const featureAdapter = createEntityAdapter<FeatureData>({
  selectId: (feature) => feature.id,
  sortComparer: (a, b) => a.name.localeCompare(b.name)
})

const featureSlice = createSlice({
  name: 'feature',
  initialState: featureAdapter.getInitialState({
    loading: false,
    error: null
  }),
  reducers: {
    addFeature: featureAdapter.addOne,
    updateFeature: featureAdapter.updateOne,
    removeFeature: featureAdapter.removeOne,
    setFeatures: featureAdapter.setAll
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeatures.fulfilled, (state, action) => {
        featureAdapter.setAll(state, action.payload)
        state.loading = false
      })
  }
})

// Generated selectors
export const {
  selectAll: selectAllFeatures,
  selectById: selectFeatureById,
  selectIds: selectFeatureIds
} = featureAdapter.getSelectors((state: RootState) => state.feature)
```

## Performance Optimization

### Memoized Selectors
```typescript
import { createSelector } from '@reduxjs/toolkit'

// Expensive filtering/sorting operations
export const selectExpensiveComputation = createSelector(
  [selectFeatureData, selectFeatureFilters],
  (data, filters) => {
    // This will only recompute when data or filters change
    return data
      .filter(item => complexFilterLogic(item, filters))
      .map(item => expensiveTransformation(item))
      .sort((a, b) => complexSortLogic(a, b))
  }
)

// Multi-level memoization
export const selectNestedData = createSelector(
  [selectAllFeatures, selectUserPreferences],
  (features, preferences) => {
    return features.map(feature => ({
      ...feature,
      userSpecificData: calculateUserData(feature, preferences)
    }))
  }
)
```

### State Cleanup
```typescript
// Cleanup actions for memory management
const featureSlice = createSlice({
  name: 'feature',
  initialState,
  reducers: {
    // Clear stale data
    clearStaleData: (state) => {
      const now = Date.now()
      state.data = state.data.filter(item => 
        (now - new Date(item.lastAccessed).getTime()) < 24 * 60 * 60 * 1000
      )
    },
    
    // Reset to initial state
    resetSlice: () => initialState,
    
    // Partial cleanup
    clearCache: (state) => {
      state.cache = {}
      state.lastFetchTime = null
    }
  }
})
```

## Task-Specific Implementation Guidelines

### Adding New Slice (20-25 min task)
1. **Step 1**: Define state interface and initial state (5 min)
2. **Step 2**: Create basic reducers (8 min)
3. **Step 3**: Add async thunks if needed (7 min)
4. **Step 4**: Export selectors and actions (5 min)

### Adding Async Thunk (15-20 min task)
1. **Step 1**: Define thunk function with error handling (10 min)
2. **Step 2**: Add extraReducers for thunk states (5 min)
3. **Step 3**: Test loading/error states (5 min)

### Creating Custom Hook (10-15 min task)
1. **Step 1**: Identify common selector/dispatch patterns (3 min)
2. **Step 2**: Create reusable hook (8 min)
3. **Step 3**: Add to component (4 min)

## Quality Checklist for Redux

### Before Implementation
```
[ ] Task broken into <25 min chunks
[ ] State shape planned and normalized
[ ] Actions identified and named consistently
[ ] Async operations mapped out
[ ] Error handling strategy defined
```

### After Implementation
```
[ ] yarn lint:fix passed
[ ] yarn format applied
[ ] yarn type-check passed
[ ] All actions properly typed
[ ] Async thunks handle errors
[ ] Selectors are memoized appropriately
[ ] State updates are immutable
[ ] No business logic in components
[ ] Custom hooks created for common patterns
[ ] Slice size under 100 lines
```

### Redux Specific Checks
```
[ ] State shape is flat and normalized
[ ] Actions follow naming conventions
[ ] Reducers are pure functions
[ ] Async operations use createAsyncThunk
[ ] Loading and error states handled
[ ] Selectors use createSelector for performance
[ ] No direct state mutations
[ ] Store properly typed with RootState
[ ] Custom hooks reduce component complexity
```

---

**Remember**: Keep slices focused and under 100 lines, use async thunks for API calls, memoize expensive selectors, and extract common patterns into custom hooks.