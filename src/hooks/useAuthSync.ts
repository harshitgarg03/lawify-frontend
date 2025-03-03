import { useEffect } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { loginUser } from '@api/user'
import { setUser, clearUser, setAccessToken } from '@redux/slices/userSlice'
import { useDispatch } from 'react-redux'

export const useAuthSync = () => {
  const { isLoaded: isAuthLoaded, isSignedIn, getToken } = useAuth()
  const { user } = useUser()
  const dispatch = useDispatch()

  useEffect(() => {
    const syncUser = async () => {
      if (!isAuthLoaded) return

      if (!isSignedIn || !user) {
        // Clear Redux store when user logs out
        dispatch(clearUser())
        return
      }

      try {
        // Get user details from Clerk
        const primaryEmail = user.primaryEmailAddress?.emailAddress

        // Get the access token from Clerk
        const token = await getToken()
        if (token) {
          dispatch(setAccessToken(token))
        }

        // Sync with our backend
        const response = await loginUser(
          user.id, // Using Clerk's user ID as the unique token
          user.fullName ?? user.firstName ?? 'Anonymous',
          primaryEmail ?? 'anonymous@example.com',
          token ?? undefined // Pass the token to the loginUser function
        )

        dispatch(setUser(response))
      } catch (error) {
        console.error('Error syncing user:', error)
      }
    }

    syncUser()
  }, [isAuthLoaded, isSignedIn, user, getToken, dispatch])

  return {
    isAuthLoaded,
    isSignedIn
  }
}
