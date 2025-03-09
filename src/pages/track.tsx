import { NextPage } from 'next'
import { useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/router'
import { useEffect } from 'react'
import Link from 'next/link'
import TrackLayout from '@components/Track/TrackLayout'

const Track: NextPage = () => {
  const { isSignedIn, isLoaded } = useAuth()
  const router = useRouter()

  // Redirect to home if not authenticated
  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push('/')
    }
  }, [isLoaded, isSignedIn, router])

  if (!isLoaded || !isSignedIn) {
    return null
  }

  return (
    <TrackLayout>
      <div className="flex flex-col w-full h-full p-6">
        <h1 className="text-2xl font-bold mb-4">Home - Dashboard</h1>

        <div className="w-full border-t border-gray-200 mb-4 mt-2"></div>

        <div className="flex items-center mb-6">
          <Link href="/track">
            <span className="text-gray-600 hover:text-gray-900">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 inline"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
            </span>
          </Link>
          <span className="mx-2">/</span>
          <span>Home</span>
          <span className="mx-2">/</span>
          <span className="text-gray-500">Dashboard</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="border rounded-lg p-4 bg-white">
            <div className="text-4xl font-bold mb-2 text-center">527</div>
            <div className="text-green-600 text-center">Total Case</div>
          </div>

          <div className="border rounded-lg p-4 bg-white">
            <div className="text-4xl font-bold mb-2 text-center">0</div>
            <div className="text-green-600 text-center">Custom Case</div>
          </div>

          <div className="border rounded-lg p-4 bg-white">
            <div className="text-4xl font-bold mb-2 text-center">165</div>
            <div className="text-green-600 text-center">Pending Case</div>
          </div>

          <div className="border rounded-lg p-4 bg-white">
            <div className="text-4xl font-bold mb-2 text-center">0</div>
            <div className="text-green-600 text-center">Cases Added Last Month</div>
          </div>

          <div className="border rounded-lg p-4 bg-white">
            <div className="text-4xl font-bold mb-2 text-center">335</div>
            <div className="text-green-600 text-center">Disposed Case</div>
          </div>

          <div className="border rounded-lg p-4 bg-white">
            <div className="text-4xl font-bold mb-2 text-center">0</div>
            <div className="text-green-600 text-center">Total Arbitration</div>
          </div>

          <div className="border rounded-lg p-4 bg-white">
            <div className="text-4xl font-bold mb-2 text-center">27</div>
            <div className="text-green-600 text-center">Status Not Available</div>
          </div>

          <div className="border rounded-lg p-4 bg-white">
            <div className="text-4xl font-bold mb-2 text-center">3</div>
            <div className="text-green-600 text-center">Liquidation Case</div>
          </div>
        </div>
      </div>
    </TrackLayout>
  )
}

export default Track
