import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'
import { store } from '@redux/store'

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

// Request interceptor for private client - automatically adds token from Redux
privateClient.interceptors.request.use((config) => {
  // Get the latest token from Redux store on every request
  const token = store.getState().user.accessToken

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
