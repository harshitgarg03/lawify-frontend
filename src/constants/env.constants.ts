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

// Clerk configuration helpers
export const getClerkPublishableKey = () => {
  const key = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  if (!key) {
    console.error('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is not set')
  }
  return key
}

export const getClerkFrontendApi = () => {
  return process.env.NEXT_PUBLIC_CLERK_FRONTEND_API
}

export const getClerkSignInUrl = () => {
  return process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL || '/sign-in'
}

export const getClerkSignUpUrl = () => {
  return process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL || '/sign-up'
}
