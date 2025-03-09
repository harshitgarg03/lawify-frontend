import { NextPage } from 'next'
import { useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/router'
import { useEffect } from 'react'
import Link from 'next/link'
import TrackLayout from '@components/Track/TrackLayout'

const Causelist: NextPage = () => {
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
        <h1 className="text-2xl font-bold mb-4">Causelist</h1>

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
          <span className="text-gray-500">Causelist</span>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">Today&apos;s Causelist</h2>
            <div className="flex space-x-4">
              <div className="relative">
                <select className="block appearance-none w-full bg-white border border-gray-300 hover:border-gray-400 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>All Courts</option>
                  <option>Supreme Court</option>
                  <option>High Court</option>
                  <option>District Court</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <svg
                    className="fill-current h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
              <input
                type="date"
                className="border border-gray-300 px-4 py-2 rounded shadow focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded-lg">
              <thead>
                <tr className="bg-gray-100 text-gray-700 text-sm leading-normal">
                  <th className="py-3 px-6 text-left">Sr. No.</th>
                  <th className="py-3 px-6 text-left">Case Number</th>
                  <th className="py-3 px-6 text-left">Title</th>
                  <th className="py-3 px-6 text-left">Court</th>
                  <th className="py-3 px-6 text-left">Judge</th>
                  <th className="py-3 px-6 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="text-gray-600 text-sm font-light">
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-6 text-left">1</td>
                  <td className="py-3 px-6 text-left">CWP-1234-2023</td>
                  <td className="py-3 px-6 text-left">Smith vs. State</td>
                  <td className="py-3 px-6 text-left">High Court - Court 5</td>
                  <td className="py-3 px-6 text-left">Hon. Justice Williams</td>
                  <td className="py-3 px-6 text-left">
                    <span className="bg-blue-100 text-blue-800 py-1 px-3 rounded-full text-xs">
                      Listed
                    </span>
                  </td>
                </tr>
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-6 text-left">2</td>
                  <td className="py-3 px-6 text-left">CRM-5678-2023</td>
                  <td className="py-3 px-6 text-left">Johnson vs. Company Ltd.</td>
                  <td className="py-3 px-6 text-left">District Court - Court 2</td>
                  <td className="py-3 px-6 text-left">Hon. Justice Miller</td>
                  <td className="py-3 px-6 text-left">
                    <span className="bg-green-100 text-green-800 py-1 px-3 rounded-full text-xs">
                      Hearing
                    </span>
                  </td>
                </tr>
                <tr className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-6 text-left">3</td>
                  <td className="py-3 px-6 text-left">CIV-9012-2023</td>
                  <td className="py-3 px-6 text-left">Davis vs. Corporation Inc.</td>
                  <td className="py-3 px-6 text-left">Supreme Court - Court 1</td>
                  <td className="py-3 px-6 text-left">Hon. Justice Thompson</td>
                  <td className="py-3 px-6 text-left">
                    <span className="bg-purple-100 text-purple-800 py-1 px-3 rounded-full text-xs">
                      Arguments
                    </span>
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

export default Causelist
