import { NextPage } from 'next'
import { useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/router'
import { useEffect } from 'react'
import Link from 'next/link'
import TrackLayout from '@components/Track/TrackLayout'

const MyCases: NextPage = () => {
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
        <h1 className="text-2xl font-bold mb-4">Cases - My Cases</h1>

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
          <Link href="/track">
            <span className="text-gray-600 hover:text-gray-900">Home</span>
          </Link>
          <span className="mx-2">/</span>
          <span className="text-gray-500">My Cases</span>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-4">My Cases</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded-lg">
              <thead>
                <tr className="bg-gray-100 text-gray-700 text-sm leading-normal">
                  <th className="py-3 px-6 text-left">Case Number</th>
                  <th className="py-3 px-6 text-left">Title</th>
                  <th className="py-3 px-6 text-left">Court</th>
                  <th className="py-3 px-6 text-left">Status</th>
                  <th className="py-3 px-6 text-left">Next Date</th>
                  <th className="py-3 px-6 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="text-gray-600 text-sm font-light">
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-6 text-left">CWP-1234-2023</td>
                  <td className="py-3 px-6 text-left">Smith vs. State</td>
                  <td className="py-3 px-6 text-left">High Court</td>
                  <td className="py-3 px-6 text-left">
                    <span className="bg-green-100 text-green-800 py-1 px-3 rounded-full text-xs">
                      Active
                    </span>
                  </td>
                  <td className="py-3 px-6 text-left">15 Aug 2023</td>
                  <td className="py-3 px-6 text-left">
                    <button className="text-blue-600 hover:text-blue-900">View</button>
                  </td>
                </tr>
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-6 text-left">CRM-5678-2023</td>
                  <td className="py-3 px-6 text-left">Johnson vs. Company Ltd.</td>
                  <td className="py-3 px-6 text-left">District Court</td>
                  <td className="py-3 px-6 text-left">
                    <span className="bg-yellow-100 text-yellow-800 py-1 px-3 rounded-full text-xs">
                      Pending
                    </span>
                  </td>
                  <td className="py-3 px-6 text-left">22 Aug 2023</td>
                  <td className="py-3 px-6 text-left">
                    <button className="text-blue-600 hover:text-blue-900">View</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </TrackLayout>
  )
}

export default MyCases
