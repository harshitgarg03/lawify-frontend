import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios'
import { getAPIBaseURL, getWorkflowsAPIBaseURL } from '@constants/env.constants'

const API_BASE_URL = getAPIBaseURL()
const WORKFLOWS_API_BASE_URL = getWorkflowsAPIBaseURL()

interface ApiErrorResponse {
  message?: string
  code?: string
  details?: any
}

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

// Public API client - no authentication required
export const publicClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    accept: 'application/json'
  }
})

// Private API client - with automatic token authentication
export const privateClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    accept: 'application/json'
  }
})

// Dedicated client for workflows/agents service (separate base URL)
export const workflowsClient: AxiosInstance = axios.create({
  baseURL: WORKFLOWS_API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    accept: 'application/json'
  }
})

// Token manager to handle Clerk token retrieval
class ClerkTokenManager {
  private tokenPromise: Promise<string | null> | null = null

  async getToken(): Promise<string | null> {
    // Reuse existing promise if one is in flight
    if (this.tokenPromise) {
      return this.tokenPromise
    }

    this.tokenPromise = this.fetchTokenFromClerk()

    try {
      const token = await this.tokenPromise
      this.tokenPromise = null // Reset after completion
      return token
    } catch (error) {
      this.tokenPromise = null // Reset on error
      throw error
    }
  }

  private async fetchTokenFromClerk(): Promise<string | null> {
    try {
      console.log('🔍 [DEBUG] Starting token retrieval process...')
      // Check if we're in browser environment
      if (typeof window === 'undefined') {
        console.log('❌ [DEBUG] Not in browser environment')
        return null
      }

      // Try multiple approaches to get the Clerk instance
      let clerkInstance: any = null

      // Approach 1: Check for Clerk on window
      console.log('🔍 [DEBUG] Checking window.Clerk...')
      console.log('🔍 [DEBUG] window.Clerk exists:', !!(window as any).Clerk)
      if ((window as any).Clerk) {
        clerkInstance = (window as any).Clerk
        console.log('✅ [DEBUG] Found Clerk instance via window.Clerk')
        console.log('🔍 [DEBUG] Clerk instance:', {
          loaded: clerkInstance.loaded,
          user: !!clerkInstance.user,
          session: !!clerkInstance.session,
          sessionId: clerkInstance.session?.id
        })
      }

      // Approach 2: Check for __clerk_db_jwt (Clerk's internal token storage)
      console.log('🔍 [DEBUG] Checking window.__clerk_db_jwt...')
      const directToken = (window as any).__clerk_db_jwt
      console.log('🔍 [DEBUG] Direct token exists:', !!directToken)
      if (!clerkInstance && directToken) {
        console.log('✅ [DEBUG] Found token via __clerk_db_jwt')
        console.log(
          '🔍 [DEBUG] Token preview:',
          directToken ? `${directToken.substring(0, 20)}...` : 'null'
        )

        return directToken
      }

      // Approach 3: Try to get from document
      if (!clerkInstance && typeof document !== 'undefined') {
        console.log('🔍 [DEBUG] Checking document for Clerk script...')
        const clerkScript = document.querySelector('script[data-clerk-js-version]')
        console.log('🔍 [DEBUG] Clerk script found:', !!clerkScript)
        if (clerkScript && (window as any).Clerk) {
          clerkInstance = (window as any).Clerk
          console.log('✅ [DEBUG] Found Clerk instance via document script')
        }
      }

      // If we have a Clerk instance, try to get the session token
      if (clerkInstance && clerkInstance.session) {
        console.log('🔍 [DEBUG] Attempting to get session token...')
        console.log('🔍 [DEBUG] Session details:', {
          id: clerkInstance.session.id,
          status: clerkInstance.session.status,
          user: clerkInstance.session.user?.id
        })
        const sessionToken = await clerkInstance.session.getToken()
        console.log('🔍 [DEBUG] Session token retrieved:', !!sessionToken)
        if (sessionToken) {
          console.log('🔍 [DEBUG] Token preview:', `${sessionToken.substring(0, 20)}...`)
        }
        return sessionToken
      } else {
        console.log('❌ [DEBUG] No valid Clerk session found')
        console.log('🔍 [DEBUG] Clerk instance:', !!clerkInstance)
        console.log('🔍 [DEBUG] Session exists:', !!(clerkInstance && clerkInstance.session))
      }

      // Try to get token from localStorage as fallback
      console.log('🔍 [DEBUG] Checking localStorage for stored token...')
      const storedToken = localStorage.getItem('__clerk_token')
      console.log('🔍 [DEBUG] Stored token exists:', !!storedToken)
      if (storedToken) {
        console.log('✅ [DEBUG] Found token in localStorage')
        console.log('🔍 [DEBUG] Token preview:', `${storedToken.substring(0, 20)}...`)
        return storedToken
      }

      console.log('❌ [DEBUG] No token found via any method')
      return null
    } catch (error) {
      console.error('❌ [DEBUG] Error fetching Clerk token:', error)
      return null
    }
  }
}

const tokenManager = new ClerkTokenManager()

// Request interceptor for private client - automatically adds token from Clerk
privateClient.interceptors.request.use(async (config) => {
  console.log('🚀 [DEBUG] Request interceptor triggered for:', config.url)
  console.log('🔍 [DEBUG] Request method:', config.method?.toUpperCase())
  console.log('🔍 [DEBUG] Current headers:', Object.keys(config.headers || {}))

  try {
    console.log('🔍 [DEBUG] Getting token from tokenManager...')
    // Get the latest token from Clerk on every request
    const token = await tokenManager.getToken()

    console.log('🔍 [DEBUG] Token retrieval result:', {
      hasToken: !!token,
      tokenLength: token?.length,
      tokenPreview: token ? `${token.substring(0, 20)}...` : 'null'
    })

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
      console.log('✅ [DEBUG] Authorization header added to request')
      console.log('🔍 [DEBUG] Final headers:', Object.keys(config.headers || {}))
    } else {

      console.log(
        '❌ [DEBUG] No token available - request will be sent without Authorization header'
      )


      console.log('❌ [DEBUG] No token available - request will be sent without Authorization header')

    }
  } catch (error) {
    console.error('❌ [DEBUG] Error getting token for request:', error)
    // Continue with request even if token fetch fails
  }

  console.log('🚀 [DEBUG] Sending request with final config:', {
    url: config.url,
    method: config.method,
    hasAuthHeader: !!config.headers?.Authorization,
    contentType: config.headers?.['Content-Type']
  })

  return config
})

// Response interceptor for error handling on both clients
const responseInterceptor = (response: AxiosResponse) => response

const errorInterceptor = (error: AxiosError) => {
  console.error('❌ [DEBUG] API Error interceptor triggered')
  console.error('❌ [DEBUG] Error details:', {
    message: error.message,
    status: error.response?.status,
    statusText: error.response?.statusText,
    url: error.config?.url,
    method: error.config?.method,
    hasAuthHeader: !!error.config?.headers?.Authorization,
    responseData: error.response?.data
  })

  if (axios.isAxiosError(error)) {
    console.error('❌ [DEBUG] Creating ApiError from AxiosError')
    const apiError = new ApiError(error)
    console.error('❌ [DEBUG] ApiError created:', {
      status: apiError.status,
      code: apiError.code,
      isAuthError: apiError.isAuthError(),
      isValidationError: apiError.isValidationError(),
      isNetworkError: apiError.isNetworkError()
    })
    throw apiError
  }

  console.error('❌ [DEBUG] Non-Axios error, throwing as-is')
  throw error
}

// Add error handling to both clients
publicClient.interceptors.response.use(responseInterceptor, errorInterceptor)
privateClient.interceptors.response.use(responseInterceptor, errorInterceptor)
workflowsClient.interceptors.response.use(responseInterceptor, errorInterceptor)
