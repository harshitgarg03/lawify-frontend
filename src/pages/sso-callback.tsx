import { useEffect } from 'react'
import { useClerk } from '@clerk/nextjs'
import { useRouter } from 'next/router'
import Layout from '@components/Layout/Layout'

export default function SSOCallback() {
  const { handleRedirectCallback } = useClerk()
  const router = useRouter()

  useEffect(() => {
    const handleCallback = async () => {
      try {
        console.log('Starting SSO callback handling...')
        await handleRedirectCallback({})
        console.log('SSO callback successful, redirecting to /')
        router.push('/')
      } catch (error) {
        console.error('SSO callback error:', error)
        // Log more details about the error
        if (error instanceof Error) {
          console.error('Error message:', error.message)
          console.error('Error stack:', error.stack)
        }
        router.push('/sign-in?error=oauth_callback_error')
      }
    }

    handleCallback()
  }, [handleRedirectCallback, router])

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl mb-6 shadow-lg">
            <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Completing sign in...</h2>
          <p className="text-gray-600">Please wait while we redirect you to your dashboard</p>
        </div>
      </div>
    </Layout>
  )
}
