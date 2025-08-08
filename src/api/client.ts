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
      // Check if we're in browser environment
      if (typeof window === 'undefined') {
        return null
      }

      // Try multiple approaches to get the Clerk instance
      let clerkInstance: any = null

      // Approach 1: Check for Clerk on window
      if ((window as any).Clerk) {
        clerkInstance = (window as any).Clerk
      }

      // Approach 2: Check for __clerk_db_jwt (Clerk's internal token storage)
      if (!clerkInstance && (window as any).__clerk_db_jwt) {
        return (window as any).__clerk_db_jwt
      }

      // Approach 3: Try to get from document
      if (!clerkInstance && typeof document !== 'undefined') {
        const clerkScript = document.querySelector('script[data-clerk-js-version]')
        if (clerkScript && (window as any).Clerk) {
          clerkInstance = (window as any).Clerk
        }
      }

      // If we have a Clerk instance, try to get the session token
      if (clerkInstance && clerkInstance.session) {
        return await clerkInstance.session.getToken()
      }

      // Try to get token from localStorage as fallback
      const storedToken = localStorage.getItem('__clerk_token')
      if (storedToken) {
        return storedToken
      }

      return null
    } catch (error) {
      console.error('Error fetching Clerk token:', error)
      return null
    }
  }
}

const tokenManager = new ClerkTokenManager()

// Request interceptor for private client - automatically adds token from Clerk
privateClient.interceptors.request.use(async (config) => {
  try {
    // Get the latest token from Clerk on every request
    const token = await tokenManager.getToken()

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch (error) {
    console.error('Error getting token for request:', error)
    // Continue with request even if token fetch fails
  }

  return config
})

// Response interceptor for error handling on both clients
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
workflowsClient.interceptors.response.use(responseInterceptor, errorInterceptor)
