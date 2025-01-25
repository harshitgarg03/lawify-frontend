import Layout from '@components/Layout/Layout'
import { useState } from 'react'
import { useRouter } from 'next/router'
import { useToast } from '@apideck/components'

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
      // Check if we have permission already
      const permissionStatus = await navigator.permissions.query({
        name: 'microphone' as PermissionName
      })

      if (permissionStatus.state === 'denied') {
        // User has previously denied permission
        addToast({
          title: 'Microphone Access Required',
          description:
            'Please enable microphone access in your browser settings to start recording.',
          type: 'error',
          autoClose: false
        })
        return
      }

      router.push('/recording')
    } catch (error) {
      // If permissions API is not supported, just try navigating
      router.push('/recording')
    }
  }

  return (
    <Layout>
      <div className="p-8 h-full flex flex-col">
        {/* Past Calls Section */}
        <section className="mb-8 flex-grow">
          <h2 className="text-2xl font-semibold mb-4">Past Calls</h2>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-4 px-6 font-semibold">Title</th>
                  <th className="text-left py-4 px-6 font-semibold">Date</th>
                  <th className="text-left py-4 px-6 font-semibold">Duration</th>
                  <th className="text-left py-4 px-6 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {calls.map((call) => (
                  <tr
                    key={call.id}
                    className="border-b border-gray-200 hover:bg-gray-50 cursor-pointer"
                    onClick={() => console.log(`Clicked call ${call.id}`)}
                  >
                    <td className="py-4 px-6">{call.title}</td>
                    <td className="py-4 px-6">{call.date}</td>
                    <td className="py-4 px-6">{call.duration}</td>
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
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <h3 className="text-xl font-medium mb-2">Begin a New Recording</h3>
            <p className="text-gray-600 mb-6">
              Start a new call recording or upload an existing audio file
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={handleStartRecording}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Start Recording
              </button>
              <button className="px-6 py-3 border border-blue-600 text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-colors">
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
