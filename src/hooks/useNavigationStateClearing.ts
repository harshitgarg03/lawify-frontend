import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { useAppDispatch } from '@redux/store'
import { clearMessages } from '@redux/slices/conversationSlice'
import { clearAllFiles } from '@redux/slices/filesSlice'

/**
 * Hook that automatically clears Redux state based on navigation patterns
 * - Index page (/): Clears both conversations and files
 * - Conversation page (/conversation): Clears files only
 * - All other pages: No clearing
 */
export const useNavigationStateClearing = () => {
  const router = useRouter()
  const dispatch = useAppDispatch()

  useEffect(() => {
    const handleRouteChangeStart = (url: string) => {
      // Extract the pathname from the URL (remove query params and hash)
      const pathname = url.split('?')[0].split('#')[0]

      switch (pathname) {
        case '/':
          // Index page - clear both conversations and files
          dispatch(clearMessages())
          dispatch(clearAllFiles())
          break

        case '/conversation':
          // Conversation page - clear files only
          dispatch(clearAllFiles())
          break

        // All other pages - no clearing needed
        default:
          break
      }
    }

    // Listen to route change events
    router.events.on('routeChangeStart', handleRouteChangeStart)

    // Cleanup event listener
    return () => {
      router.events.off('routeChangeStart', handleRouteChangeStart)
    }
  }, [router.events, dispatch])
}
