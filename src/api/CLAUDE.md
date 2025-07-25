# API Layer Standards & Patterns

## Overview
Centralized API client patterns for consistent data fetching, error handling, and request/response management across the application. All API functions should be small (max 100 lines per file), focused, and follow established conventions.

The API layer uses two distinct clients: **publicClient** for endpoints that don't require authentication, and **privateClient** for user-specific endpoints with automatic token management via Redux.

## API Client Architecture

### Dual Client Configuration
```typescript
// api/client.ts - Public and Private clients
import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { store } from '@redux/store'

const API_BASE_URL = getAPIBaseURL()

// Custom error interface for API responses
interface ApiErrorResponse {
  message?: string
  code?: string
  details?: any
}

// Public API client - no authentication required
export const publicClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'accept': 'application/json'
  }
})

// Private API client - with automatic token authentication
export const privateClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'accept': 'application/json'
  }
})

// Request interceptor for private client - automatically adds token from Redux
privateClient.interceptors.request.use((config) => {
  // Get the latest token from Redux store on every request
  const token = store.getState().user.accessToken
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  
  return config
})
```

### Centralized Error Handling
```typescript
// Custom error class for API errors
export class ApiError extends Error {
  public status: number
  public code: string
  public details?: any

  constructor(axiosError: AxiosError) {
    const errorData = axiosError.response?.data as ApiErrorResponse
    const message = errorData?.message || axiosError.message
    super(message)
    
    this.name = 'ApiError'
    this.status = axiosError.response?.status || 500
    this.code = errorData?.code || 'UNKNOWN_ERROR'
    this.details = errorData?.details
  }

  public isNetworkError(): boolean {
    return !this.status || this.status >= 500
  }

  public isAuthError(): boolean {
    return this.status === 401 || this.status === 403
  }

  public isValidationError(): boolean {
    return this.status === 400 || this.status === 422
  }
}

// Response interceptors for error handling on both clients
const responseInterceptor = (response: AxiosResponse) => response

const errorInterceptor = (error: AxiosError) => {
  console.error('API Error:', error)
  
  if (axios.isAxiosError(error)) {
    console.error('API Error details:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    })
    throw new ApiError(error)
  }
  
  throw error
}

// Add error handling to both clients
publicClient.interceptors.response.use(responseInterceptor, errorInterceptor)
privateClient.interceptors.response.use(responseInterceptor, errorInterceptor)
```

## API Function Patterns

### Client Selection Guide

**Use `publicClient` for:**
- Public endpoints that don't require authentication
- Case templates, public legal data, system status

**Use `privateClient` for:**
- User-specific endpoints requiring authentication
- Conversations, messages, vault files, scan sheets, user data

### Public API Example
```typescript
// api/case.ts - Public API functions
import { publicClient, ApiError } from './client'
import { CaseTemplate } from '@models/case'

export const getCaseTemplates = async (): Promise<CaseTemplate[]> => {
  try {
    const response = await publicClient.get<{ templates: CaseTemplate[] }>('/case-templates/')
    const templates = response?.data?.templates || []
    return templates
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error fetching case templates:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    return []
  }
}
```

### Private API Example  
```typescript
// api/conversations.ts - Private API functions
import { privateClient, ApiError } from './client'
import { Conversation } from '@models/conversations'

export const getConversations = async (sender_id: number): Promise<Conversation[]> => {
  try {
    if (!sender_id) return []

    const response = await privateClient.get<Conversation[]>(`/conversations/${sender_id}`)
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error fetching conversations:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    return []
  }
}
```

### CRUD Operations Template
```typescript
// api/[resource].ts - Resource-specific API functions (Private)
import { privateClient, ApiError } from './client'

export interface CreateResourceRequest {
  name: string
  description?: string
}

export interface ResourceResponse {
  id: string
  name: string
  description: string
  createdAt: string
  updatedAt: string
}

// Keep each function focused and under 15 lines
export const getResource = async (id: string): Promise<ResourceResponse> => {
  try {
    const response = await privateClient.get(`/resources/${id}`)
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error fetching resource:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}

export const createResource = async (
  data: CreateResourceRequest
): Promise<ResourceResponse> => {
  try {
    const response = await privateClient.post('/resources', data)  
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error creating resource:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}
```

### Complex Query Parameters
```typescript
// Handle complex search/filter parameters
export interface SearchParams {
  query?: string
  filters?: Record<string, any>
  sort?: { field: string, direction: 'asc' | 'desc' }
  pagination?: { page: number, limit: number }
}

export const searchResources = async (
  params: SearchParams
): Promise<{ items: ResourceResponse[], total: number }> => {
  try {
    // Build query string from complex params
    const queryParams = new URLSearchParams()
    
    if (params.query) queryParams.set('q', params.query)
    if (params.pagination?.page) queryParams.set('page', params.pagination.page.toString())
    if (params.pagination?.limit) queryParams.set('limit', params.pagination.limit.toString())
    if (params.sort) {
      queryParams.set('sortBy', params.sort.field)
      queryParams.set('sortDir', params.sort.direction)
    }
    
    // Add filters
    if (params.filters) {
      Object.entries(params.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.set(`filter[${key}]`, value.toString())
        }
      })
    }
    
    const response = await apiClient.get(`/resources/search?${queryParams}`)
    return response.data
  } catch (error) {
    throw new ApiError(error)
  }
}
```

## React Query Integration

### Updated Hook Signatures
With the new client architecture, React Query hooks have simplified signatures since authentication is handled automatically:

```typescript
// Before: Manual token passing (OLD PATTERN - DO NOT USE)
const { data } = useConversations(userId, accessToken) // ❌ Old way

// After: Automatic token management (NEW PATTERN) 
const { data } = useConversations(userId) // ✅ New way
```

### Query Hooks Pattern
```typescript
// api/conversations.ts - React Query integration (Updated)
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// Simplified hook signature - no more accessToken parameter
export const useConversations = (sender_id: number) => {
  const query = useQuery({
    queryKey: ['conversations', sender_id],
    queryFn: () => getConversations(sender_id), // No token passing needed
    enabled: sender_id > 0 // Only fetch if we have a valid sender ID
  })

  return query
}

// Vault files hook - simplified signature
export const useVaultFiles = (userId: number) => {
  const query = useQuery({
    queryKey: ['vault-files', userId],
    queryFn: () => listVaultFiles(userId) // Token automatically included
  })

  return query
}

// Scan sheets hook - no more token dependency
export const useScanSheets = (senderId: number) => {
  const query = useQuery({
    queryKey: ['scan-sheets', senderId],
    queryFn: () => listScanSheets(senderId),
    enabled: senderId > 0 // Simplified enabled condition
  })

  return query
}
```

### Mutation Hooks with New Pattern
```typescript
// api/llms.ts - Message sending with automatic auth
export const useCreateMessage = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: addMessage, // No token parameter needed
    onSuccess: (data) => {
      // Invalidate conversation data
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
      queryClient.invalidateQueries({ queryKey: ['messages', data.conversation_id] })
    },
  })
}
```

### Migration Guide for Existing Hooks
```typescript
// OLD PATTERN (Before client update)
export const useOldConversations = (userId: number, accessToken?: string) => {
  return useQuery({
    queryKey: ['conversations', userId, accessToken],
    queryFn: () => getConversations(userId, accessToken),
    enabled: userId > 0 && !!accessToken
  })
}

// NEW PATTERN (After client update)
export const useConversations = (userId: number) => {
  return useQuery({
    queryKey: ['conversations', userId], // Remove accessToken from key
    queryFn: () => getConversations(userId), // Remove accessToken parameter
    enabled: userId > 0 // Simplified condition
  })
}
```

### Optimistic Updates Pattern
```typescript
// Optimistic updates for better UX
export const useOptimisticUpdateResource = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: resourceApi.updateResource,
    onMutate: async (variables) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: resourceKeys.detail(variables.id) })
      
      // Snapshot previous value
      const previousResource = queryClient.getQueryData(resourceKeys.detail(variables.id))
      
      // Optimistically update
      queryClient.setQueryData(resourceKeys.detail(variables.id), (old: ResourceResponse) => ({
        ...old,
        ...variables,
        updatedAt: new Date().toISOString()
      }))
      
      return { previousResource }
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousResource) {
        queryClient.setQueryData(resourceKeys.detail(variables.id), context.previousResource)
      }
    },
    onSettled: (data) => {
      // Always refetch after error or success
      if (data) {
        queryClient.invalidateQueries({ queryKey: resourceKeys.detail(data.id) })
      }
    },
  })
}
```

## Automatic Token Management

### How Redux Integration Works

The private client automatically retrieves the latest authentication token from Redux on every request:

```typescript
// Key benefit: Token updates in Redux are immediately available to all API calls
privateClient.interceptors.request.use((config) => {
  // This runs on EVERY request, getting the fresh token
  const token = store.getState().user.accessToken
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  
  return config
})
```

### Token Lifecycle

1. **User Authentication**: `useAuthSync` hook gets token from Clerk
2. **Redux Storage**: Token stored via `dispatch(setAccessToken(token))`
3. **Automatic Usage**: All `privateClient` requests include latest token
4. **Token Refresh**: When token updates, all subsequent requests use new token

### Benefits

✅ **No Manual Token Passing**: API functions have clean signatures  
✅ **Real-time Updates**: Token changes are immediately reflected  
✅ **DRY Principle**: Eliminates repetitive authorization code  
✅ **Type Safety**: Simpler function signatures reduce errors  
✅ **Maintainability**: Authentication logic centralized in one place  

## File Upload Patterns

### File Upload with Automatic Auth
```typescript
// api/upload.ts - File upload handling (Updated)
import { privateClient, ApiError } from './client'

export interface UploadResponse {
  fileId: string
  fileName: string
  fileSize: number
  mimeType: string
  url: string
}

export const uploadFile = async (
  file: File,
  onProgress?: (progress: number) => void
): Promise<UploadResponse> => {
  const formData = new FormData()
  formData.append('file', file)
  
  try {
    const response = await privateClient.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = (progressEvent.loaded / progressEvent.total) * 100
          onProgress(Math.round(progress))
        }
      },
    })
    
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error uploading file:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}
```

## Task-Specific Implementation Guidelines

### Adding New Public API Endpoint (10-15 min task)
1. **Step 1**: Define TypeScript interfaces (3 min)
2. **Step 2**: Implement API function with `publicClient` (5 min)
3. **Step 3**: Add React Query hook (4 min)
4. **Step 4**: Handle error states with `ApiError` (3 min)

### Adding New Private API Endpoint (10-15 min task)
1. **Step 1**: Define TypeScript interfaces (3 min)
2. **Step 2**: Implement API function with `privateClient` (5 min)
3. **Step 3**: Add React Query hook (simplified signature) (4 min)
4. **Step 4**: Handle error states with `ApiError` (3 min)

### Migrating Existing API Function (5-8 min task)
1. **Step 1**: Update imports to use new client (1 min)
2. **Step 2**: Remove manual header management (2 min)
3. **Step 3**: Update error handling to use `ApiError` (3 min)
4. **Step 4**: Update React Query hook signature (2 min)

### Implementing Search/Filter API (15-20 min task)  
1. **Step 1**: Define search parameters interface (4 min)
2. **Step 2**: Build query string logic (6 min)
3. **Step 3**: Create search API function with appropriate client (6 min)
4. **Step 4**: Add React Query integration (4 min)

## Performance & Caching Guidelines

### Caching Strategy
```typescript
// Configure appropriate cache times based on data volatility
const CACHE_TIMES = {
  STATIC_DATA: 15 * 60 * 1000,    // 15 minutes (rarely changes)
  DYNAMIC_DATA: 2 * 60 * 1000,    // 2 minutes (changes frequently)  
  USER_DATA: 30 * 1000,           // 30 seconds (user-specific)
  REAL_TIME: 0,                   // No cache (real-time data)
} as const

// Apply caching based on data type
export const useStaticResource = (id: string) => {
  return useQuery({
    queryKey: resourceKeys.detail(id),
    queryFn: () => resourceApi.getResource(id),
    staleTime: CACHE_TIMES.STATIC_DATA,
    cacheTime: CACHE_TIMES.STATIC_DATA * 2,
  })
}
```

### Request Deduplication
```typescript
// React Query automatically deduplicates identical requests
// But for manual deduplication:
const requestCache = new Map<string, Promise<any>>()

export const dedupedApiCall = async <T>(
  cacheKey: string, 
  apiCall: () => Promise<T>
): Promise<T> => {
  if (requestCache.has(cacheKey)) {
    return requestCache.get(cacheKey)!
  }
  
  const promise = apiCall().finally(() => {
    requestCache.delete(cacheKey)
  })
  
  requestCache.set(cacheKey, promise)
  return promise
}
```

## Quality Checklist for API Layer

### Before Implementation
```
[ ] Task broken into <20 min chunks (faster with new client!)
[ ] Client type determined (public vs private)
[ ] TypeScript interfaces defined
[ ] Error handling strategy planned
[ ] Caching requirements identified
```

### After Implementation  
```
[ ] yarn lint:fix passed
[ ] yarn format applied
[ ] yarn type-check passed
[ ] Correct client used (publicClient/privateClient)
[ ] Error states handled with ApiError class
[ ] Loading states implemented  
[ ] TypeScript types are strict (no any types)
[ ] React Query hook has simplified signature
[ ] No manual token passing
[ ] File size under 100 lines
```

### API Specific Checks (Updated)
```
[ ] Correct client imported (publicClient or privateClient)
[ ] No manual Authorization header management
[ ] ApiError class used for error handling
[ ] Request/response types properly defined
[ ] React Query hooks don't include accessToken parameters
[ ] Query keys don't include accessToken
[ ] API functions have clean signatures (no token params)
[ ] Error handling follows if/instanceof ApiError pattern
[ ] Console.error messages are descriptive
[ ] Functions are focused (single responsibility)
[ ] No duplicate authentication logic
```

### Migration Checklist (For Existing APIs)
```
[ ] Old axios imports replaced with client imports
[ ] Manual header management removed
[ ] accessToken parameters removed from functions
[ ] accessToken parameters removed from React Query hooks
[ ] Query keys updated to remove accessToken
[ ] Error handling updated to use ApiError
[ ] Component calls updated to remove token passing
[ ] Unused accessToken variables removed
```

## Quick Reference

### Import Statements
```typescript
// For public APIs (no auth needed)
import { publicClient, ApiError } from './client'

// For private APIs (automatic auth)
import { privateClient, ApiError } from './client'
```

### Function Templates
```typescript
// Public API function
export const getPublicData = async (): Promise<DataType[]> => {
  try {
    const response = await publicClient.get<DataType[]>('/public-endpoint')
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error fetching public data:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    return []
  }
}

// Private API function  
export const getPrivateData = async (userId: number): Promise<DataType[]> => {
  try {
    const response = await privateClient.get<DataType[]>(`/private-endpoint/${userId}`)
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('Error fetching private data:', error.message)
    } else {
      console.error('Unexpected error:', error)
    }
    return []
  }
}
```

### Hook Templates
```typescript
// React Query hook (simplified signature)
export const usePrivateData = (userId: number) => {
  return useQuery({
    queryKey: ['private-data', userId], // No accessToken in key
    queryFn: () => getPrivateData(userId), // No accessToken parameter
    enabled: userId > 0
  })
}
```

---

**Remember**: Use the appropriate client (public/private), handle errors with ApiError, keep functions focused, and enjoy the simplified signatures with automatic token management!