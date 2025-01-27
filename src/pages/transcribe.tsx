import Layout from '@components/Layout/Layout'
import { useState } from 'react'
import { useRouter } from 'next/router'
import { useToast } from '@apideck/components'
import { createErrorToast } from '@helpers/toast'
import { RECORDING_PAGE_ROUTE } from '@constants/pages.constants'

interface Call {
  id: string
  date: string
  duration: string
  status: 'completed' | 'in-progress' | 'failed'
  title: string
}

// Mock data - replace with actual API call later
const mockCalls: Call[] = [
  {
    id: '1',
    date: '2024-03-20',
    duration: '15:30',
    status: 'completed',
    title: 'Client Meeting - Project Review'
  },
  {
    id: '2',
    date: '2024-03-19',
    duration: '45:20',
    status: 'completed',
    title: 'Team Sync'
  }
]

const TranscriptionPage = () => {
  const [calls] = useState<Call[]>(mockCalls)
  const router = useRouter()
  const { addToast } = useToast()

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800'
      case 'failed':
        return 'bg-red-100 text-red-800'
      default:
        return ''
    }
  }

  const handleStartRecording = async () => {
    try {
      const permissionStatus = await navigator.permissions.query({
        name: 'microphone' as PermissionName
      })

      if (permissionStatus.state === 'denied') {
        createErrorToast(
          addToast,
          'Please enable microphone access in your browser settings to start recording.',
          {
            title: 'Microphone Access Required',
            autoClose: false
          }
        )
        return
      }

      router.push(RECORDING_PAGE_ROUTE)
    } catch (error) {
      router.push(RECORDING_PAGE_ROUTE)
    }
  }

  return (
    <Layout>
      <div className="p-8 h-full flex flex-col">
        {/* Past Calls Section */}
        <section className="mb-8 flex-grow">
          <h2 className="text-2xl font-semibold mb-4">Past Calls</h2>
          <div className="rounded-lg shadow overflow-hidden border border-border_color-primary">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-border_color-primary">
                  <th className="text-left py-4 px-6 font-semibold text-text_color-primary">
                    Title
                  </th>
                  <th className="text-left py-4 px-6 font-semibold text-text_color-primary">
                    Date
                  </th>
                  <th className="text-left py-4 px-6 font-semibold text-text_color-primary">
                    Duration
                  </th>
                  <th className="text-left py-4 px-6 font-semibold text-text_color-primary">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {calls.map((call) => (
                  <tr
                    key={call.id}
                    className="border-b border-border_color-primary hover:bg-bg_color-hover cursor-pointer transition-colors"
                    onClick={() => console.log(`Clicked call ${call.id}`)}
                  >
                    <td className="py-4 px-6 text-text_color-primary">{call.title}</td>
                    <td className="py-4 px-6 text-text_color-secondary">{call.date}</td>
                    <td className="py-4 px-6 text-text_color-secondary">{call.duration}</td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusStyles(
                          call.status
                        )}`}
                      >
                        {call.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* New Call Section */}
        <section className="flex-none">
          <h2 className="text-2xl font-semibold mb-4">Start New Call</h2>
          <div className="grid grid-cols-2 gap-6">
            {/* Recording Card */}
            <div
              onClick={handleStartRecording}
              className="group relative border-2 border-border_color-primary rounded-lg p-6 hover:border-blue-600 transition-all cursor-pointer flex flex-col items-center justify-center text-center"
            >
              <div className="h-12 w-12 mb-4 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <circle cx="12" cy="12" r="6" fill="currentColor" />
                </svg>
              </div>
              <h3 className="text-lg font-medium mb-2">Start Recording</h3>
              <p className="text-gray-600 text-sm">Record a new call directly from your browser</p>
            </div>

            {/* Upload Card */}
            <div className="group relative border-2 border-border_color-primary rounded-lg p-6 hover:border-blue-600 transition-all cursor-pointer flex flex-col items-center justify-center text-center">
              <div className="h-12 w-12 mb-4 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-medium mb-2">Upload Audio</h3>
              <p className="text-gray-600 text-sm">Upload an existing audio recording</p>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  )
}

export default TranscriptionPage
