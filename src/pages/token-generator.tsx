import { useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { NextPage } from 'next'

const TokenGenerator: NextPage = () => {
  const { getToken, isSignedIn } = useAuth()
  const { user } = useUser()
  const [token, setToken] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [copied, setCopied] = useState(false)

  const generateToken = async () => {
    if (!isSignedIn) {
      setError('You must be signed in to generate a token')
      return
    }

    setLoading(true)
    setError('')
    setCopied(false)

    try {
      console.log('🔑 Generating long-term token...')
      const longTermToken = await getToken({ template: 'long-term-testing-token' })

      if (longTermToken) {
        console.log('✅ Token generated successfully')
        console.log('Token preview:', `${longTermToken.substring(0, 50)}...`)
        setToken(longTermToken)

        // Auto-copy to clipboard
        await navigator.clipboard.writeText(longTermToken)
        setCopied(true)
      } else {
        setError('Failed to generate token - no token returned')
      }
    } catch (err: any) {
      console.error('❌ Error generating token:', err)
      setError(err.message || 'Failed to generate token')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async () => {
    if (token) {
      await navigator.clipboard.writeText(token)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Token Generator</h1>
          <p className="text-gray-600 mb-6">You must be signed in to generate tokens</p>
          <a
            href="/sign-in"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Sign In
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Long-term JWT Token Generator</h1>
          <p className="text-gray-600 mb-8">
            Generate a long-term JWT token for API testing (expires in ~10 years)
          </p>

          {/* User Info */}
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <h2 className="text-lg font-semibold text-blue-900 mb-2">Current User</h2>
            <div className="space-y-1 text-sm">
              <p>
                <span className="font-medium">User ID:</span> {user?.id}
              </p>
              <p>
                <span className="font-medium">Email:</span>{' '}
                {user?.primaryEmailAddress?.emailAddress}
              </p>
              <p>
                <span className="font-medium">Name:</span> {user?.firstName} {user?.lastName}
              </p>
            </div>
          </div>

          {/* Generate Button */}
          <div className="mb-6">
            <button
              onClick={generateToken}
              disabled={loading}
              className={`w-full py-3 px-6 rounded-lg font-medium text-white transition-colors ${
                loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {loading ? 'Generating Token...' : 'Generate Long-term Token'}
            </button>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-center">
                <div className="text-red-400 mr-3">❌</div>
                <div>
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Token Display */}
          {token && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <div className="text-green-400 mr-3">✅</div>
                  <h3 className="text-sm font-medium text-green-800">
                    Token Generated Successfully
                  </h3>
                </div>
                {copied && <p className="text-sm text-green-700">Token copied to clipboard!</p>}
              </div>

              {/* Token Preview */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-lg font-semibold text-gray-900">Your Long-term Token</h3>
                  <button
                    onClick={copyToClipboard}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-3 rounded transition-colors"
                  >
                    {copied ? 'Copied!' : 'Copy Token'}
                  </button>
                </div>
                <div className="bg-white border rounded p-3 font-mono text-sm break-all text-gray-800">
                  {token}
                </div>
              </div>

              {/* Usage Instructions */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="text-sm font-medium text-yellow-800 mb-2">⚠️ Security Warning</h3>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• This token expires in ~10 years</li>
                  <li>• Only use for testing purposes</li>
                  <li>• Store securely and don&apos;t share publicly</li>
                  <li>
                    • Use in API requests:{' '}
                    <code className="bg-yellow-100 px-1 rounded">
                      Authorization: Bearer {token.substring(0, 20)}...
                    </code>
                  </li>
                </ul>
              </div>

              {/* Test Commands */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Test Your Token</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Test with backend API:</p>
                    <code className="block bg-gray-800 text-green-400 text-xs p-2 rounded font-mono overflow-x-auto">
                      curl -H "Authorization: Bearer {token.substring(0, 20)}..." \{'\n'}
                      {'     '}http://localhost:8000/api/v1/users/me
                    </code>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">
                      Or test with Postman/Insomnia:
                    </p>
                    <div className="bg-gray-100 p-2 rounded text-xs">
                      <div>
                        <span className="font-medium">Header:</span> Authorization
                      </div>
                      <div>
                        <span className="font-medium">Value:</span> Bearer {token.substring(0, 30)}
                        ...
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TokenGenerator
