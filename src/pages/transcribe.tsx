import Layout from '@components/Layout/Layout'
import { useRouter } from 'next/router'
import { useToast } from '@apideck/components'
import { createErrorToast } from '@helpers/toast'
import { RECORDING_PAGE_ROUTE, CALL_DETAILS_PAGE_ROUTE } from '@constants/pages.constants'
import { useUserCalls } from '@api/scribe'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useUsageStats, checkFeatureAccess } from '@api/usage'
import { useUsageLimitModal } from '@hooks/useUsageLimitModal'
import EmptyLoader from '@components/Loader/EmptyLoader'

const TranscriptionPage = () => {
  const router = useRouter()
  const { addToast } = useToast()
  const { clerkUserId } = useSelector((state: RootState) => state.user)
  const { data: userCalls, isLoading } = useUserCalls(clerkUserId)
  const { usage } = useUsageStats(clerkUserId)
  const { showUsageLimitModal } = useUsageLimitModal()

  const handleStartRecording = async () => {
    // Check if user has access to start recording
    if (usage && !checkFeatureAccess(usage)) {
      showUsageLimitModal()
      return
    }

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

  const handleViewCall = (callId: string) => {
    router.push(CALL_DETAILS_PAGE_ROUTE(callId))
  }

  return (
    <Layout>
      <div className="p-8 h-full flex flex-col">
        {/* Past Calls Section */}
        <section className="mb-8 flex-grow">
          <h2 className="text-2xl font-semibold mb-4">Past Calls</h2>
          <div className="rounded-lg shadow overflow-hidden border border-border_color-primary">
            {isLoading ? (
              <div className="flex flex-col h-[300px] items-center justify-center">
                <EmptyLoader size={50} text="Loading calls..." />
              </div>
            ) : !userCalls || userCalls.length === 0 ? (
              <div className="flex flex-col h-[300px] items-center justify-center">
                <EmptyLoader size={50} text="No calls yet" />
              </div>
            ) : (
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-border_color-primary">
                    <th className="text-left py-4 px-6 font-semibold text-text_color-primary w-full">
                      Title
                    </th>
                    <th className="text-right py-4 px-6 font-semibold text-text_color-primary">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {userCalls.map((call) => (
                    <tr
                      key={call.meeting_id}
                      onClick={() => handleViewCall(call.meeting_id)}
                      className="border-b border-border_color-primary hover:bg-bg_color-hover cursor-pointer transition-colors"
                    >
                      <td className="py-4 px-6 text-text_color-primary">{call.meeting_name}</td>
                      <td className="py-4 px-6 text-right">
                        <span className="px-3 py-1 rounded-full text-sm font-medium capitalize bg-green-100 text-green-800">
                          completed
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* New Call Section */}
        <section className="flex-none">
          <h2 className="text-2xl font-semibold mb-4">Start New Call</h2>
          <div>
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
          </div>
        </section>
      </div>
    </Layout>
  )
}

export default TranscriptionPage
