import { privateClient } from './client'

interface UserLoginRequest {
  name: string
  email: string
  clerk_user_id: string
}

interface UserLoginResponse extends UserLoginRequest {
  success: boolean
}

/* eslint-disable */
export const loginUser = async (
  clerkUserId: string,
  name: string,
  email: string,
  accessToken?: string
) => {
  try {
    const request: UserLoginRequest = {
      clerk_user_id: clerkUserId,
      name: name,
      email: email
    }

    // Use privateClient which automatically handles authentication
    const response = await privateClient.post<UserLoginResponse>('/users/login', request)

    return response.data
  } catch (error) {
    console.error('Login error:', error)
    return {
      success: false,
      clerk_user_id: '',
      name: '',
      email: ''
    }
  }
}
