import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'

const API_BASE_URL = getAPIBaseURL()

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

// Helper function to get token from Clerk
const getClerkToken = async (): Promise<string | null> => {
  try {
    // Access Clerk instance from window object (available after Clerk is loaded)
    if (typeof window !== 'undefined' && (window as any).__clerk) {
      const clerk = (window as any).__clerk
      if (clerk.session) {
        return await clerk.session.getToken()
      }
    }
    return null
  } catch (error) {
    console.error('Error getting Clerk token:', error)
    return null
  }
}

// Request interceptor for private client - automatically adds token from Clerk
privateClient.interceptors.request.use(async (config) => {
  // Get the latest token from Clerk on every request
  const token = await getClerkToken()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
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
