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
                    className="border-b border-border_color-primary hover:bg-bg_color-hover transition-colors cursor-pointer"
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
          <div className="bg-bg_color-sidebar rounded-lg shadow p-8 text-center border border-border_color-primary">
            <h3 className="text-xl font-medium mb-2 text-text_color-primary">
              Begin a New Recording
            </h3>
            <p className="text-text_color-secondary mb-6">
              Start a new call recording or upload an existing audio file
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={handleStartRecording}
                className="px-6 py-3 bg-bg_color-button-primary text-text_color-inverted rounded-lg font-medium hover:bg-bg_color-button-primary-hover transition-colors"
              >
                Start Recording
              </button>
              <button className="px-6 py-3 border border-border_color-primary text-text_color-primary rounded-lg font-medium hover:bg-bg_color-hover transition-colors">
                Upload Audio File
              </button>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  )
}

export default TranscriptionPage
