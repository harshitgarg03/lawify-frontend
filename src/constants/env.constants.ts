export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL

export const getAPIBaseURL = () => {
  if (!API_BASE_URL) {
    throw new Error('Missing API_BASE_URL environment variable')
  }
  return API_BASE_URL
}
