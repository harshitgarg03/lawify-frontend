import { useState } from 'react'
import { useSignIn } from '@clerk/nextjs'
import Head from 'next/head'
import Layout from '@components/Layout/Layout'

export default function Page() {
  const { signIn, isLoaded } = useSignIn()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const signInWithGoogle = async () => {
    if (!isLoaded) return

    try {
      setIsLoading(true)
      setError(null)
      await signIn.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: '/sso-callback',
        redirectUrlComplete: '/'
      })
    } catch (error) {
      console.error('OAuth error:', error)
      setError('Failed to sign in. Please try again.')
      setIsLoading(false)
    }
  }

  return (
    <>
      <Head>
        <title>Sign In - Donna Legal</title>
        <meta
          name="description"
          content="Sign in to your Donna Legal account to access AI-powered legal assistance and case management tools."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta property="og:title" content="Sign In - Donna Legal" />
        <meta property="og:description" content="Access your AI-powered legal assistant" />
        <meta name="robots" content="noindex" />
      </Head>

      <Layout>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 px-4">
          <div className="w-full max-w-md animate-fade-in">
            {/* Logo/Brand Section */}
            <div className="text-center mb-7 animate-slide-up">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl mb-5 shadow-lg transform transition-transform hover:scale-105">
                <span className="text-xl font-bold text-white">D</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">
                Welcome to Donna
              </h1>
              <p className="text-gray-600 text-base font-medium">Your AI-powered legal assistant</p>
            </div>

            {/* Sign In Card */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-7 animate-slide-up-delay">
              <div className="text-center mb-7">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Sign in to continue</h2>
                <p className="text-gray-600 text-sm">Access your legal workspace securely</p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-lg animate-shake">
                  <div className="flex items-center space-x-2">
                    <svg
                      className="w-4 h-4 text-red-500 flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="text-xs text-red-700 font-medium">{error}</p>
                  </div>
                </div>
              )}

              {/* Google Sign In Button */}
              <button
                onClick={signInWithGoogle}
                disabled={!isLoaded || isLoading}
                className="w-full group relative overflow-hidden bg-white border-2 border-gray-200 rounded-2xl px-6 py-3.5 text-gray-700 font-semibold text-base transition-all duration-300 hover:border-gray-300 hover:shadow-lg hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 focus:outline-none focus:ring-4 focus:ring-blue-500/20"
                aria-label="Sign in with Google"
              >
                {/* Hover effect - moved behind content */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-purple-50 opacity-0 group-hover:opacity-30 transition-opacity duration-300 rounded-2xl -z-10" />

                <div className="relative z-10 flex items-center justify-center space-x-3">
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
                  ) : (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                  )}
                  <span>{isLoading ? 'Signing in...' : 'Continue with Google'}</span>
                </div>
              </button>

              {/* Security Notice */}
              <div className="mt-6 p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex items-start space-x-2">
                  <div className="flex-shrink-0">
                    <svg
                      className="w-4 h-4 text-slate-600 mt-0.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.031 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-900 mb-1">
                      Enterprise-Grade Security
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Your data is protected with bank-level encryption. We never store your Google
                      credentials locally.
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-6 text-center">
                <p className="text-xs text-gray-500 leading-relaxed">
                  By signing in, you agree to our{' '}
                  <a
                    href="/terms"
                    className="text-blue-600 hover:text-blue-700 font-medium transition-colors focus:outline-none focus:underline"
                    tabIndex={0}
                  >
                    Terms of Service
                  </a>{' '}
                  and{' '}
                  <a
                    href="/privacy"
                    className="text-blue-600 hover:text-blue-700 font-medium transition-colors focus:outline-none focus:underline"
                    tabIndex={0}
                  >
                    Privacy Policy
                  </a>
                </p>
              </div>
            </div>

            {/* Additional Info */}
            <div className="mt-6 text-center animate-fade-in-delay">
              <p className="text-xs text-gray-500">
                Need help?{' '}
                <a
                  href="/support"
                  className="text-blue-600 hover:text-blue-700 font-medium transition-colors focus:outline-none focus:underline"
                  tabIndex={0}
                >
                  Contact Support
                </a>
              </p>
            </div>
          </div>
        </div>
      </Layout>
    </>
  )
}
