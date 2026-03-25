export const getAPIBaseURL = () => {
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000'
  return API_BASE_URL
}

// Secondary API base URL (e.g., for workflows/agents service)
export const getWorkflowsAPIBaseURL = () => {
  const WORKFLOWS_API_BASE_URL =
    process.env.NEXT_PUBLIC_WORKFLOWS_API_BASE_URL ?? 'http://localhost:9000'
  return WORKFLOWS_API_BASE_URL
}
