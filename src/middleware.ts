process.env.CLERK_API_URL = 'https://api.clerk.com'
process.env.CLERK_FRONTEND_API = 'moving-sturgeon-62.clerk.accounts.dev'
process.env.CLERK_ENABLE_PROXY_URL = 'false' // <—— This is the key line
process.env.CLERK_PROXY_URL = '' // Ensure it's blank

import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isPublicRoute = createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)', '/'])

export default clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
    // Skip Next.js internals AND Clerk internal API paths
    '/((?!_next|_clerk|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)'
  ]
}
