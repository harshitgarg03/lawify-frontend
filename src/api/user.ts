import axios from 'axios'
import { getAPIBaseURL } from '@constants/env.constants'

const API_BASE_URL = getAPIBaseURL()

interface UserLoginRequest {
  name: string
  email: string
  unique_token: string
}

interface UserLoginResponse extends UserLoginRequest {
  id: number
}

/* eslint-disable */
export const loginUser = async (
  uniqueToken: string,
  name: string,
  email: string,
  accessToken?: string
) => {
  try {
    const request: UserLoginRequest = {
      unique_token: uniqueToken,
      name: name,
      email: email
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      accept: 'application/json'
    }

    // Add Authorization header if accessToken is provided
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    const response = await axios.post<UserLoginResponse>(`${API_BASE_URL}/users/login`, request, {
      headers
    })
    return response.data
  } catch (error) {
    console.error('Login error:', error)
    return {
      id: -1,
      unique_token: '',
      name: '',
      email: ''
    }
  }
}
