# API Layer Standards & Patterns

## Overview
Centralized API client patterns for consistent data fetching, error handling, and request/response management across the application. All API functions should be small (max 100 lines per file), focused, and follow established conventions.

## API Client Architecture

### Base Client Configuration
```typescript
// api/client.ts - Base axios configuration
import axios, { AxiosInstance, AxiosError } from 'axios'
import { useAuth } from '@clerk/nextjs'

const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json'
    }
  })
  
  // Request interceptor for auth
  client.interceptors.request.use((config) => {
    const { getToken } = useAuth()
    const token = getToken()
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    return config
  })
  
  // Response interceptor for error handling
  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      return Promise.reject(new ApiError(error))
    }
  )
  
  return client
}

export const apiClient = createApiClient()
```

### Standardized Error Handling
```typescript
// api/errors.ts - Centralized error management
export class ApiError extends Error {
  public status: number
  public code: string
  public details?: any
  
  constructor(axiosError: AxiosError) {
    const message = axiosError.response?.data?.message || axiosError.message
    super(message)
    
    this.name = 'ApiError'
    this.status = axiosError.response?.status || 500
    this.code = axiosError.response?.data?.code || 'UNKNOWN_ERROR'
    this.details = axiosError.response?.data?.details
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

// Error handling utilities
export const handleApiError = (error: unknown): string => {
  if (error instanceof ApiError) {
    if (error.isAuthError()) {
      return 'Authentication required. Please sign in.'
    }
    if (error.isValidationError()) {
      return error.details?.message || 'Invalid input provided.'
    }
    if (error.isNetworkError()) {
      return 'Network error. Please check your connection.'
    }
    return error.message
  }
  
  return 'An unexpected error occurred.'
}
```

## API Function Patterns

### CRUD Operations Template
```typescript
// api/[resource].ts - Resource-specific API functions
export interface CreateResourceRequest {
  name: string
  description?: string
}

export interface UpdateResourceRequest extends Partial<CreateResourceRequest> {
  id: string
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
    const response = await apiClient.get(`/resources/${id}`)
    return response.data
  } catch (error) {
    throw new ApiError(error)
  }
}

export const createResource = async (
  data: CreateResourceRequest
): Promise<ResourceResponse> => {
  try {
    const response = await apiClient.post('/resources', data)  
    return response.data
  } catch (error) {
    throw new ApiError(error)
  }
}

export const updateResource = async (
  data: UpdateResourceRequest
): Promise<ResourceResponse> => {
  try {
    const { id, ...updateData } = data
    const response = await apiClient.put(`/resources/${id}`, updateData)
    return response.data
  } catch (error) {
    throw new ApiError(error)
  }
}

export const deleteResource = async (id: string): Promise<void> => {
  try {
    await apiClient.delete(`/resources/${id}`)
  } catch (error) {
    throw new ApiError(error)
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

### Query Hooks Pattern
```typescript
// hooks/api/useResources.ts - React Query integration
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as resourceApi from '@/api/resources'

// Query keys for cache management
export const resourceKeys = {
  all: ['resources'] as const,
  lists: () => [...resourceKeys.all, 'list'] as const,
  list: (params: resourceApi.SearchParams) => [...resourceKeys.lists(), params] as const,
  details: () => [...resourceKeys.all, 'detail'] as const,
  detail: (id: string) => [...resourceKeys.details(), id] as const,
}

// Data fetching hooks
export const useResource = (id: string) => {
  return useQuery({
    queryKey: resourceKeys.detail(id),
    queryFn: () => resourceApi.getResource(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const useResources = (params: resourceApi.SearchParams) => {
  return useQuery({
    queryKey: resourceKeys.list(params),
    queryFn: () => resourceApi.searchResources(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

// Mutation hooks
export const useCreateResource = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: resourceApi.createResource,
    onSuccess: () => {
      // Invalidate and refetch resource lists
      queryClient.invalidateQueries({ queryKey: resourceKeys.lists() })
    },
  })
}

export const useUpdateResource = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: resourceApi.updateResource,
    onSuccess: (data) => {
      // Update specific resource in cache
      queryClient.setQueryData(resourceKeys.detail(data.id), data)
      // Invalidate lists to ensure consistency
      queryClient.invalidateQueries({ queryKey: resourceKeys.lists() })
    },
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

## File Upload Patterns

### File Upload API
```typescript
// api/upload.ts - File upload handling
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
    const response = await apiClient.post('/upload', formData, {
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
    throw new ApiError(error)
  }
}

// Multiple file upload
export const uploadFiles = async (
  files: File[],
  onProgress?: (fileIndex: number, progress: number) => void
): Promise<UploadResponse[]> => {
  const uploads = files.map((file, index) => 
    uploadFile(file, (progress) => onProgress?.(index, progress))
  )
  
  return Promise.all(uploads)
}
```

## Task-Specific Implementation Guidelines

### Adding New API Endpoint (15-20 min task)
1. **Step 1**: Define TypeScript interfaces (5 min)
2. **Step 2**: Implement API function (8 min)
3. **Step 3**: Add React Query hook (7 min)

### Implementing Search/Filter API (20-25 min task)  
1. **Step 1**: Define search parameters interface (5 min)
2. **Step 2**: Build query string logic (8 min)
3. **Step 3**: Create search API function (7 min)
4. **Step 4**: Add React Query integration (5 min)

### Adding File Upload (25-30 min task)
1. **Step 1**: Create upload API function (10 min)
2. **Step 2**: Add progress tracking (8 min)
3. **Step 3**: Create upload hook (7 min)
4. **Step 4**: Handle error states (5 min)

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
[ ] Task broken into <25 min chunks
[ ] API endpoint documented/tested
[ ] TypeScript interfaces defined
[ ] Error handling strategy planned
[ ] Caching requirements identified
[ ] Authentication requirements clear
```

### After Implementation  
```
[ ] yarn lint:fix passed
[ ] yarn format applied
[ ] yarn type-check passed
[ ] Error states handled gracefully
[ ] Loading states implemented  
[ ] TypeScript types are strict
[ ] React Query integration tested
[ ] Optimistic updates working (if applicable)
[ ] File uploads handle progress (if applicable)
[ ] No duplicate API logic
[ ] Cache invalidation working
```

### API Specific Checks
```
[ ] All endpoints use centralized error handling
[ ] Request/response types are properly defined
[ ] Authentication headers included where needed
[ ] Query parameters built correctly
[ ] File uploads handle progress and errors
[ ] Cache keys are consistent and descriptive
[ ] Optimistic updates rollback on error
[ ] API functions are focused (single responsibility)
```

---

**Remember**: Keep API functions small and focused, handle errors consistently, and leverage React Query for efficient data management. Always run quality checks after changes.