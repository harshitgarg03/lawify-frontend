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
export const loginUser = async (uniqueToken: string, name: string, email: string) => {
  try {
    const request: UserLoginRequest = {
      unique_token: 'This is token',
      name: 'gpt-4o',
      email: 'gpt-4o@gmail.com'
    }

    const response = await axios.post<UserLoginResponse>(`${API_BASE_URL}/users/login`, request)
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
