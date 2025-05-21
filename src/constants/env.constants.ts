export const getAPIBaseURL = () => {
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000'
  return API_BASE_URL
}
